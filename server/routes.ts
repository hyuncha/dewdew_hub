import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertLandingSchema, insertProjectSchema, insertFeedbackSchema, insertAnnouncementSchema, insertSiteSettingSchema, insertAnalyticsEventSchema } from "@shared/schema";
import { z } from "zod";
import crypto from "crypto";

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // ============ SEO ROUTES ============

  // Dynamic sitemap.xml generation
  app.get("/sitemap.xml", async (req, res) => {
    try {
      const landings = await storage.getActiveLandings();
      const baseUrl = `${req.protocol}://${req.get('host')}`;
      const today = new Date().toISOString().split('T')[0];
      
      let sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>`;
      
      for (const landing of landings) {
        const lastmod = landing.updatedAt ? new Date(landing.updatedAt).toISOString().split('T')[0] : today;
        sitemap += `
  <url>
    <loc>${baseUrl}/${landing.slug}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
      }
      
      sitemap += `
</urlset>`;
      
      res.set('Content-Type', 'application/xml');
      res.send(sitemap);
    } catch (error) {
      res.status(500).send('Error generating sitemap');
    }
  });

  // robots.txt
  app.get("/robots.txt", (req, res) => {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${baseUrl}/sitemap.xml`;
    
    res.set('Content-Type', 'text/plain');
    res.send(robotsTxt);
  });

  // ============ PUBLIC ROUTES ============

  // Get active landings for carousel
  app.get("/api/landings", async (_req, res) => {
    try {
      const landings = await storage.getActiveLandings();
      res.json(landings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch landings" });
    }
  });

  // Get landing by slug
  app.get("/api/landings/slug/:slug", async (req, res) => {
    try {
      const landing = await storage.getLandingBySlug(req.params.slug);
      if (!landing) {
        return res.status(404).json({ error: "Landing not found" });
      }
      res.json(landing);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch landing" });
    }
  });

  // Get projects for a landing
  app.get("/api/landings/:landingId/projects", async (req, res) => {
    try {
      const projects = await storage.getProjectsByLanding(req.params.landingId);
      res.json(projects);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  });

  // Submit feedback
  app.post("/api/feedback", async (req, res) => {
    try {
      const data = insertFeedbackSchema.parse(req.body);
      const created = await storage.createFeedback(data);
      res.status(201).json(created);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to submit feedback" });
    }
  });

  // Get active announcements
  app.get("/api/announcements", async (_req, res) => {
    try {
      const items = await storage.getActiveAnnouncements();
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch announcements" });
    }
  });

  // Get site settings (public)
  app.get("/api/settings", async (_req, res) => {
    try {
      const settings = await storage.getSiteSettings();
      const obj: Record<string, string> = {};
      settings.forEach(s => { obj[s.key] = s.value; });
      res.json(obj);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  // ============ ADMIN ROUTES ============

  // Admin login
  app.post("/api/admin/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      const admin = await storage.getAdminByEmail(email);
      if (!admin || admin.passwordHash !== hashPassword(password)) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      await storage.updateAdminLastLogin(admin.id);
      (req.session as any).adminId = admin.id;
      res.json({ success: true, email: admin.email, role: admin.role });
    } catch (error) {
      res.status(500).json({ error: "Login failed" });
    }
  });

  // Admin logout
  app.post("/api/admin/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Logout failed" });
      }
      res.json({ success: true });
    });
  });

  // Check admin session
  app.get("/api/admin/me", async (req, res) => {
    const adminId = (req.session as any)?.adminId;
    if (!adminId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    res.json({ authenticated: true, adminId });
  });

  // Admin: Get all landings (including inactive)
  app.get("/api/admin/landings", async (req, res) => {
    if (!(req.session as any)?.adminId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    try {
      const landings = await storage.getLandings();
      res.json(landings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch landings" });
    }
  });

  // Admin: Create landing
  app.post("/api/admin/landings", async (req, res) => {
    if (!(req.session as any)?.adminId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    try {
      const data = insertLandingSchema.parse(req.body);
      const created = await storage.createLanding(data);
      res.status(201).json(created);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create landing" });
    }
  });

  // Admin: Update landing
  app.patch("/api/admin/landings/:id", async (req, res) => {
    if (!(req.session as any)?.adminId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    try {
      const updated = await storage.updateLanding(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: "Landing not found" });
      }
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to update landing" });
    }
  });

  // Admin: Delete landing
  app.delete("/api/admin/landings/:id", async (req, res) => {
    if (!(req.session as any)?.adminId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    try {
      await storage.deleteLanding(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete landing" });
    }
  });

  // Admin: Get all projects
  app.get("/api/admin/projects", async (req, res) => {
    if (!(req.session as any)?.adminId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    try {
      const projects = await storage.getProjects();
      res.json(projects);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  });

  // Admin: Create project
  app.post("/api/admin/projects", async (req, res) => {
    if (!(req.session as any)?.adminId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    try {
      const data = insertProjectSchema.parse(req.body);
      const created = await storage.createProject(data);
      res.status(201).json(created);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create project" });
    }
  });

  // Admin: Update project
  app.patch("/api/admin/projects/:id", async (req, res) => {
    if (!(req.session as any)?.adminId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    try {
      const updated = await storage.updateProject(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to update project" });
    }
  });

  // Admin: Delete project
  app.delete("/api/admin/projects/:id", async (req, res) => {
    if (!(req.session as any)?.adminId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    try {
      await storage.deleteProject(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete project" });
    }
  });

  // Admin: Get all feedback
  app.get("/api/admin/feedback", async (req, res) => {
    if (!(req.session as any)?.adminId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    try {
      const items = await storage.getAllFeedback();
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch feedback" });
    }
  });

  // Admin: Update feedback status
  app.patch("/api/admin/feedback/:id", async (req, res) => {
    if (!(req.session as any)?.adminId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    try {
      const { status } = req.body;
      const updated = await storage.updateFeedbackStatus(req.params.id, status);
      if (!updated) {
        return res.status(404).json({ error: "Feedback not found" });
      }
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to update feedback" });
    }
  });

  // Admin: Delete feedback
  app.delete("/api/admin/feedback/:id", async (req, res) => {
    if (!(req.session as any)?.adminId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    try {
      await storage.deleteFeedback(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete feedback" });
    }
  });

  // Admin: Get all announcements
  app.get("/api/admin/announcements", async (req, res) => {
    if (!(req.session as any)?.adminId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    try {
      const items = await storage.getAnnouncements();
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch announcements" });
    }
  });

  // Admin: Create announcement
  app.post("/api/admin/announcements", async (req, res) => {
    if (!(req.session as any)?.adminId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    try {
      const data = insertAnnouncementSchema.parse(req.body);
      const created = await storage.createAnnouncement(data);
      res.status(201).json(created);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create announcement" });
    }
  });

  // Admin: Update announcement
  app.patch("/api/admin/announcements/:id", async (req, res) => {
    if (!(req.session as any)?.adminId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    try {
      const updated = await storage.updateAnnouncement(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: "Announcement not found" });
      }
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to update announcement" });
    }
  });

  // Admin: Delete announcement
  app.delete("/api/admin/announcements/:id", async (req, res) => {
    if (!(req.session as any)?.adminId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    try {
      await storage.deleteAnnouncement(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete announcement" });
    }
  });

  // Admin: Get all site settings
  app.get("/api/admin/settings", async (req, res) => {
    if (!(req.session as any)?.adminId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    try {
      const settings = await storage.getSiteSettings();
      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  // Admin: Update site settings (batch)
  app.post("/api/admin/settings", async (req, res) => {
    if (!(req.session as any)?.adminId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    try {
      const { settings } = req.body;
      if (Array.isArray(settings)) {
        for (const s of settings) {
          const validated = insertSiteSettingSchema.parse(s);
          await storage.setSetting(validated);
        }
        res.json({ success: true });
      } else {
        const data = insertSiteSettingSchema.parse(req.body);
        const setting = await storage.setSetting(data);
        res.json(setting);
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to update setting" });
    }
  });

  // ============ ANALYTICS ROUTES ============

  // Track analytics event (public)
  app.post("/api/analytics/track", async (req, res) => {
    try {
      const data = insertAnalyticsEventSchema.parse(req.body);
      await storage.createAnalyticsEvent(data);
      res.json({ success: true });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to track event" });
    }
  });

  // Admin: Get analytics summary
  app.get("/api/admin/analytics", async (req, res) => {
    if (!(req.session as any)?.adminId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    try {
      const days = parseInt(req.query.days as string) || 30;
      const summary = await storage.getAnalyticsSummary(days);
      res.json(summary);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  // Seed initial data endpoint (for development)
  app.post("/api/admin/seed", async (req, res) => {
    try {
      // Create default admin if not exists
      const existingAdmin = await storage.getAdminByEmail("admin@dewdew.com");
      if (!existingAdmin) {
        await storage.createAdminUser({
          email: "admin@dewdew.com",
          passwordHash: hashPassword("admin123"),
          role: "admin"
        });
      }

      // Check if landings exist
      const existingLandings = await storage.getLandings();
      if (existingLandings.length === 0) {
        const seedLandings = [
          { title: "K-Town Hub", slug: "ktown", summary: "Korean community services and businesses", heroImageUrl: "/api/images/ktown", isActive: true, rotationOrder: 0 },
          { title: "Commercial Cleaners", slug: "comcleaners", summary: "Professional commercial cleaning solutions", heroImageUrl: "/api/images/comcleaners", isActive: true, rotationOrder: 1 },
          { title: "Music Studio", slug: "music", summary: "Music education and production services", heroImageUrl: "/api/images/music", isActive: true, rotationOrder: 2 },
          { title: "Tech Consulting", slug: "tech", summary: "Technology consulting and development", heroImageUrl: "/api/images/tech", isActive: true, rotationOrder: 3 },
          { title: "Culinary Arts", slug: "culinary", summary: "Gourmet food and culinary experiences", heroImageUrl: "/api/images/culinary", isActive: true, rotationOrder: 4 },
          { title: "Business Strategy", slug: "strategy", summary: "Strategic business consulting services", heroImageUrl: "/api/images/strategy", isActive: true, rotationOrder: 5 },
        ];
        for (const landing of seedLandings) {
          await storage.createLanding(landing);
        }
      }

      res.json({ success: true, message: "Seed data created" });
    } catch (error) {
      console.error("Seed error:", error);
      res.status(500).json({ error: "Failed to seed data" });
    }
  });

  return httpServer;
}
