import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, useParams, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { LayoutDashboard, FileText, FolderOpen, MessageSquare, Bell, Settings, Plus, Pencil, Trash2, LogOut } from "lucide-react";
import type { Landing, Project, Feedback, Announcement } from "@shared/schema";

const menuItems = [
  { id: "landings", label: "Landings", icon: FileText },
  { id: "projects", label: "Projects", icon: FolderOpen },
  { id: "feedback", label: "Feedback", icon: MessageSquare },
  { id: "announcements", label: "Announcements", icon: Bell },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function AdminDashboard() {
  const { section = "landings" } = useParams<{ section?: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: authData, isLoading: authLoading } = useQuery({
    queryKey: ["/api/admin/me"],
    retry: false,
  });

  useEffect(() => {
    if (!authLoading && !authData) {
      setLocation("/admin/login");
    }
  }, [authData, authLoading, setLocation]);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST", credentials: "include" });
    queryClient.invalidateQueries({ queryKey: ["/api/admin/me"] });
    setLocation("/admin/login");
  };

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center pt-16">Loading...</div>;
  }

  if (!authData) {
    return null;
  }

  return (
    <div className="min-h-screen pt-16" data-testid="page-admin-dashboard">
      <div className="flex">
        <aside className="w-64 min-h-[calc(100vh-4rem)] bg-sidebar border-r border-sidebar-border p-4">
          <div className="flex items-center gap-2 mb-6 px-2">
            <LayoutDashboard className="h-5 w-5" />
            <span className="font-semibold">Admin Panel</span>
          </div>
          <nav className="space-y-1">
            {menuItems.map((item) => (
              <Link key={item.id} href={`/admin/${item.id}`}>
                <Button
                  variant={section === item.id ? "secondary" : "ghost"}
                  className="w-full justify-start gap-2"
                  data-testid={`nav-${item.id}`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Button>
              </Link>
            ))}
          </nav>
          <div className="absolute bottom-4 left-4 right-4">
            <Button variant="ghost" className="w-full justify-start gap-2" onClick={handleLogout} data-testid="button-logout">
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </aside>

        <main className="flex-1 p-6">
          {section === "landings" && <LandingsSection />}
          {section === "projects" && <ProjectsSection />}
          {section === "feedback" && <FeedbackSection />}
          {section === "announcements" && <AnnouncementsSection />}
          {section === "settings" && <SettingsSection />}
        </main>
      </div>
    </div>
  );
}

function LandingsSection() {
  const [editingLanding, setEditingLanding] = useState<Landing | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: landings = [], isLoading } = useQuery<Landing[]>({
    queryKey: ["/api/admin/landings"],
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/admin/landings", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/landings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/landings"] });
      toast({ title: "Landing created" });
      setIsDialogOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => apiRequest("PATCH", `/api/admin/landings/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/landings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/landings"] });
      toast({ title: "Landing updated" });
      setIsDialogOpen(false);
      setEditingLanding(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/admin/landings/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/landings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/landings"] });
      toast({ title: "Landing deleted" });
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      title: formData.get("title"),
      slug: formData.get("slug"),
      summary: formData.get("summary"),
      content: formData.get("content"),
      isActive: formData.get("isActive") === "on",
      rotationOrder: parseInt(formData.get("rotationOrder") as string) || 0,
    };

    if (editingLanding) {
      updateMutation.mutate({ id: editingLanding.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold">Landings</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingLanding(null)} data-testid="button-add-landing">
              <Plus className="h-4 w-4 mr-2" />
              Add Landing
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingLanding ? "Edit Landing" : "Add Landing"}</DialogTitle>
              <DialogDescription>Fill in the landing details below.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" defaultValue={editingLanding?.title || ""} required data-testid="input-title" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">Slug</Label>
                <Input id="slug" name="slug" defaultValue={editingLanding?.slug || ""} required data-testid="input-slug" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="summary">Summary</Label>
                <Textarea id="summary" name="summary" defaultValue={editingLanding?.summary || ""} required data-testid="input-summary" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="content">Content</Label>
                <Textarea id="content" name="content" defaultValue={editingLanding?.content || ""} data-testid="input-content" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rotationOrder">Rotation Order</Label>
                <Input id="rotationOrder" name="rotationOrder" type="number" defaultValue={editingLanding?.rotationOrder || 0} data-testid="input-order" />
              </div>
              <div className="flex items-center gap-2">
                <Switch id="isActive" name="isActive" defaultChecked={editingLanding?.isActive ?? true} data-testid="switch-active" />
                <Label htmlFor="isActive">Active</Label>
              </div>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-save-landing">
                {editingLanding ? "Update" : "Create"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div>Loading...</div>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Active</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {landings.map((landing) => (
                <TableRow key={landing.id} data-testid={`row-landing-${landing.id}`}>
                  <TableCell className="font-medium">{landing.title}</TableCell>
                  <TableCell>{landing.slug}</TableCell>
                  <TableCell>{landing.rotationOrder}</TableCell>
                  <TableCell>{landing.isActive ? "Yes" : "No"}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => { setEditingLanding(landing); setIsDialogOpen(true); }} data-testid={`button-edit-${landing.id}`}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(landing.id)} data-testid={`button-delete-${landing.id}`}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}

function ProjectsSection() {
  const { data: projects = [], isLoading } = useQuery<Project[]>({
    queryKey: ["/api/admin/projects"],
  });

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold">Projects</h1>
        <Button data-testid="button-add-project">
          <Plus className="h-4 w-4 mr-2" />
          Add Project
        </Button>
      </div>
      <Card>
        <CardContent className="pt-6">
          {isLoading ? <div>Loading...</div> : projects.length === 0 ? <div className="text-muted-foreground">No projects yet.</div> : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>URL</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {projects.map((project) => (
                  <TableRow key={project.id}>
                    <TableCell>{project.name}</TableCell>
                    <TableCell>{project.url}</TableCell>
                    <TableCell>{project.status}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function FeedbackSection() {
  const { data: feedback = [], isLoading } = useQuery<Feedback[]>({
    queryKey: ["/api/admin/feedback"],
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Feedback</h1>
      <Card>
        <CardContent className="pt-6">
          {isLoading ? <div>Loading...</div> : feedback.length === 0 ? <div className="text-muted-foreground">No feedback yet.</div> : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Message</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {feedback.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.name}</TableCell>
                    <TableCell>{item.email}</TableCell>
                    <TableCell className="max-w-xs truncate">{item.message}</TableCell>
                    <TableCell>{item.status}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function AnnouncementsSection() {
  const { data: announcements = [], isLoading } = useQuery<Announcement[]>({
    queryKey: ["/api/admin/announcements"],
  });

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold">Announcements</h1>
        <Button data-testid="button-add-announcement">
          <Plus className="h-4 w-4 mr-2" />
          Add Announcement
        </Button>
      </div>
      <Card>
        <CardContent className="pt-6">
          {isLoading ? <div>Loading...</div> : announcements.length === 0 ? <div className="text-muted-foreground">No announcements yet.</div> : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Published</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {announcements.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.title}</TableCell>
                    <TableCell>{item.isPublished ? "Yes" : "No"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function SettingsSection() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Settings</h1>
      <Card>
        <CardHeader>
          <CardTitle>Site Settings</CardTitle>
          <CardDescription>Configure your site settings here.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Settings management coming soon.</p>
        </CardContent>
      </Card>
    </div>
  );
}
