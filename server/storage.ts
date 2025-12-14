import { db } from "./db";
import { eq, asc, desc, sql, and, gte } from "drizzle-orm";
import {
  type Landing, type InsertLanding, landings,
  type Project, type InsertProject, projects,
  type Feedback, type InsertFeedback, feedback,
  type Announcement, type InsertAnnouncement, announcements,
  type SiteSetting, type InsertSiteSetting, siteSettings,
  type AdminUser, type InsertAdminUser, adminUsers,
  type AnalyticsEvent, type InsertAnalyticsEvent, analyticsEvents,
} from "@shared/schema";

export interface IStorage {
  // Landings
  getLandings(): Promise<Landing[]>;
  getActiveLandings(): Promise<Landing[]>;
  getLanding(id: string): Promise<Landing | undefined>;
  getLandingBySlug(slug: string): Promise<Landing | undefined>;
  createLanding(landing: InsertLanding): Promise<Landing>;
  updateLanding(id: string, landing: Partial<InsertLanding>): Promise<Landing | undefined>;
  deleteLanding(id: string): Promise<boolean>;

  // Projects
  getProjects(): Promise<Project[]>;
  getProjectsByLanding(landingId: string): Promise<Project[]>;
  getProject(id: string): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: string, project: Partial<InsertProject>): Promise<Project | undefined>;
  deleteProject(id: string): Promise<boolean>;

  // Feedback
  getAllFeedback(): Promise<Feedback[]>;
  getFeedback(id: string): Promise<Feedback | undefined>;
  createFeedback(item: InsertFeedback): Promise<Feedback>;
  updateFeedbackStatus(id: string, status: string): Promise<Feedback | undefined>;
  deleteFeedback(id: string): Promise<boolean>;

  // Announcements
  getAnnouncements(): Promise<Announcement[]>;
  getActiveAnnouncements(): Promise<Announcement[]>;
  getAnnouncement(id: string): Promise<Announcement | undefined>;
  createAnnouncement(announcement: InsertAnnouncement): Promise<Announcement>;
  updateAnnouncement(id: string, announcement: Partial<InsertAnnouncement>): Promise<Announcement | undefined>;
  deleteAnnouncement(id: string): Promise<boolean>;

  // Site Settings
  getSiteSettings(): Promise<SiteSetting[]>;
  getSetting(key: string): Promise<SiteSetting | undefined>;
  setSetting(setting: InsertSiteSetting): Promise<SiteSetting>;

  // Admin Users
  getAdminByEmail(email: string): Promise<AdminUser | undefined>;
  createAdminUser(user: InsertAdminUser): Promise<AdminUser>;
  updateAdminLastLogin(id: string): Promise<void>;

  // Analytics
  createAnalyticsEvent(event: InsertAnalyticsEvent): Promise<AnalyticsEvent>;
  getAnalyticsSummary(days: number): Promise<{
    pageViews: number;
    ctaClicks: number;
    byLanding: { slug: string; pageViews: number; ctaClicks: number }[];
    recentEvents: AnalyticsEvent[];
  }>;
}

export class DatabaseStorage implements IStorage {
  // Landings
  async getLandings(): Promise<Landing[]> {
    return db.select().from(landings).orderBy(asc(landings.rotationOrder));
  }

  async getActiveLandings(): Promise<Landing[]> {
    return db.select().from(landings).where(eq(landings.isActive, true)).orderBy(asc(landings.rotationOrder));
  }

  async getLanding(id: string): Promise<Landing | undefined> {
    const [landing] = await db.select().from(landings).where(eq(landings.id, id));
    return landing;
  }

  async getLandingBySlug(slug: string): Promise<Landing | undefined> {
    const [landing] = await db.select().from(landings).where(eq(landings.slug, slug));
    return landing;
  }

  async createLanding(landing: InsertLanding): Promise<Landing> {
    const [created] = await db.insert(landings).values(landing).returning();
    return created;
  }

  async updateLanding(id: string, landing: Partial<InsertLanding>): Promise<Landing | undefined> {
    const [updated] = await db.update(landings).set({ ...landing, updatedAt: new Date() }).where(eq(landings.id, id)).returning();
    return updated;
  }

  async deleteLanding(id: string): Promise<boolean> {
    const result = await db.delete(landings).where(eq(landings.id, id));
    return true;
  }

  // Projects
  async getProjects(): Promise<Project[]> {
    return db.select().from(projects).orderBy(asc(projects.sortOrder));
  }

  async getProjectsByLanding(landingId: string): Promise<Project[]> {
    return db.select().from(projects).where(eq(projects.landingId, landingId)).orderBy(asc(projects.sortOrder));
  }

  async getProject(id: string): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }

  async createProject(project: InsertProject): Promise<Project> {
    const [created] = await db.insert(projects).values(project).returning();
    return created;
  }

  async updateProject(id: string, project: Partial<InsertProject>): Promise<Project | undefined> {
    const [updated] = await db.update(projects).set(project).where(eq(projects.id, id)).returning();
    return updated;
  }

  async deleteProject(id: string): Promise<boolean> {
    await db.delete(projects).where(eq(projects.id, id));
    return true;
  }

  // Feedback
  async getAllFeedback(): Promise<Feedback[]> {
    return db.select().from(feedback).orderBy(desc(feedback.createdAt));
  }

  async getFeedback(id: string): Promise<Feedback | undefined> {
    const [item] = await db.select().from(feedback).where(eq(feedback.id, id));
    return item;
  }

  async createFeedback(item: InsertFeedback): Promise<Feedback> {
    const [created] = await db.insert(feedback).values(item).returning();
    return created;
  }

  async updateFeedbackStatus(id: string, status: string): Promise<Feedback | undefined> {
    const [updated] = await db.update(feedback).set({ status }).where(eq(feedback.id, id)).returning();
    return updated;
  }

  async deleteFeedback(id: string): Promise<boolean> {
    await db.delete(feedback).where(eq(feedback.id, id));
    return true;
  }

  // Announcements
  async getAnnouncements(): Promise<Announcement[]> {
    return db.select().from(announcements).orderBy(desc(announcements.createdAt));
  }

  async getActiveAnnouncements(): Promise<Announcement[]> {
    const now = new Date();
    const all = await db.select().from(announcements).where(eq(announcements.isPublished, true));
    return all.filter(a => {
      if (a.startsAt && a.startsAt > now) return false;
      if (a.endsAt && a.endsAt < now) return false;
      return true;
    });
  }

  async getAnnouncement(id: string): Promise<Announcement | undefined> {
    const [item] = await db.select().from(announcements).where(eq(announcements.id, id));
    return item;
  }

  async createAnnouncement(announcement: InsertAnnouncement): Promise<Announcement> {
    const [created] = await db.insert(announcements).values(announcement).returning();
    return created;
  }

  async updateAnnouncement(id: string, announcement: Partial<InsertAnnouncement>): Promise<Announcement | undefined> {
    const [updated] = await db.update(announcements).set(announcement).where(eq(announcements.id, id)).returning();
    return updated;
  }

  async deleteAnnouncement(id: string): Promise<boolean> {
    await db.delete(announcements).where(eq(announcements.id, id));
    return true;
  }

  // Site Settings
  async getSiteSettings(): Promise<SiteSetting[]> {
    return db.select().from(siteSettings);
  }

  async getSetting(key: string): Promise<SiteSetting | undefined> {
    const [setting] = await db.select().from(siteSettings).where(eq(siteSettings.key, key));
    return setting;
  }

  async setSetting(setting: InsertSiteSetting): Promise<SiteSetting> {
    const existing = await this.getSetting(setting.key);
    if (existing) {
      const [updated] = await db.update(siteSettings).set({ value: setting.value, updatedAt: new Date() }).where(eq(siteSettings.key, setting.key)).returning();
      return updated;
    }
    const [created] = await db.insert(siteSettings).values(setting).returning();
    return created;
  }

  // Admin Users
  async getAdminByEmail(email: string): Promise<AdminUser | undefined> {
    const [admin] = await db.select().from(adminUsers).where(eq(adminUsers.email, email));
    return admin;
  }

  async createAdminUser(user: InsertAdminUser): Promise<AdminUser> {
    const [created] = await db.insert(adminUsers).values(user).returning();
    return created;
  }

  async updateAdminLastLogin(id: string): Promise<void> {
    await db.update(adminUsers).set({ lastLoginAt: new Date() }).where(eq(adminUsers.id, id));
  }

  // Analytics
  async createAnalyticsEvent(event: InsertAnalyticsEvent): Promise<AnalyticsEvent> {
    const [created] = await db.insert(analyticsEvents).values(event).returning();
    return created;
  }

  async getAnalyticsSummary(days: number): Promise<{
    pageViews: number;
    ctaClicks: number;
    byLanding: { slug: string; pageViews: number; ctaClicks: number }[];
    recentEvents: AnalyticsEvent[];
  }> {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const events = await db.select().from(analyticsEvents).where(gte(analyticsEvents.createdAt, since));
    
    const pageViews = events.filter(e => e.eventType === 'page_view').length;
    const ctaClicks = events.filter(e => e.eventType === 'cta_click').length;

    const byLandingMap = new Map<string, { pageViews: number; ctaClicks: number }>();
    for (const event of events) {
      if (event.landingSlug) {
        const existing = byLandingMap.get(event.landingSlug) || { pageViews: 0, ctaClicks: 0 };
        if (event.eventType === 'page_view') existing.pageViews++;
        if (event.eventType === 'cta_click') existing.ctaClicks++;
        byLandingMap.set(event.landingSlug, existing);
      }
    }
    
    const byLanding = Array.from(byLandingMap.entries()).map(([slug, data]) => ({ slug, ...data }));
    const recentEvents = events.slice(-50).reverse();

    return { pageViews, ctaClicks, byLanding, recentEvents };
  }
}

export const storage = new DatabaseStorage();
