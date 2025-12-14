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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { LayoutDashboard, FileText, FolderOpen, MessageSquare, Bell, Settings, Plus, Pencil, Trash2, LogOut, ExternalLink, BarChart3, Eye, MousePointer } from "lucide-react";
import type { Landing, Project, Feedback, Announcement, SiteSetting, AnalyticsEvent } from "@shared/schema";

const menuItems = [
  { id: "analytics", label: "Analytics", icon: BarChart3 },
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
          {section === "analytics" && <AnalyticsSection />}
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

interface AnalyticsSummary {
  pageViews: number;
  ctaClicks: number;
  byLanding: { slug: string; pageViews: number; ctaClicks: number }[];
  recentEvents: AnalyticsEvent[];
}

function AnalyticsSection() {
  const [days, setDays] = useState("30");
  
  const { data: analytics, isLoading } = useQuery<AnalyticsSummary>({
    queryKey: ["/api/admin/analytics", days],
    queryFn: async () => {
      const res = await fetch(`/api/admin/analytics?days=${days}`, { credentials: "include" });
      return res.json();
    },
  });

  const conversionRate = analytics && analytics.pageViews > 0 
    ? ((analytics.ctaClicks / analytics.pageViews) * 100).toFixed(1) 
    : "0";

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold">Analytics</h1>
        <Select value={days} onValueChange={setDays}>
          <SelectTrigger className="w-40" data-testid="select-days">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Last 7 days</SelectItem>
            <SelectItem value="30">Last 30 days</SelectItem>
            <SelectItem value="90">Last 90 days</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div>Loading...</div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                <CardTitle className="text-sm font-medium">Page Views</CardTitle>
                <Eye className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="stat-pageviews">{analytics?.pageViews || 0}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                <CardTitle className="text-sm font-medium">CTA Clicks</CardTitle>
                <MousePointer className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="stat-ctaclicks">{analytics?.ctaClicks || 0}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="stat-conversion">{conversionRate}%</div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>By Landing Page</CardTitle>
                <CardDescription>Performance breakdown by page</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Page</TableHead>
                      <TableHead>Views</TableHead>
                      <TableHead>CTA Clicks</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {analytics?.byLanding?.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={3} className="text-center text-muted-foreground">No data yet</TableCell>
                      </TableRow>
                    ) : (
                      analytics?.byLanding?.map((item) => (
                        <TableRow key={item.slug} data-testid={`row-landing-${item.slug}`}>
                          <TableCell className="font-medium">/{item.slug}</TableCell>
                          <TableCell>{item.pageViews}</TableCell>
                          <TableCell>{item.ctaClicks}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Events</CardTitle>
                <CardDescription>Latest tracked events</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>Page</TableHead>
                      <TableHead>Time</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {analytics?.recentEvents?.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={3} className="text-center text-muted-foreground">No events yet</TableCell>
                      </TableRow>
                    ) : (
                      analytics?.recentEvents?.slice(0, 10).map((event) => (
                        <TableRow key={event.id} data-testid={`row-event-${event.id}`}>
                          <TableCell>
                            <Badge variant={event.eventType === 'cta_click' ? 'default' : 'secondary'}>
                              {event.eventType}
                            </Badge>
                          </TableCell>
                          <TableCell>{event.landingSlug || '-'}</TableCell>
                          <TableCell className="text-muted-foreground">
                            {event.createdAt ? new Date(event.createdAt).toLocaleString() : '-'}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </>
      )}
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
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedLandingId, setSelectedLandingId] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("active");
  const { toast } = useToast();

  const { data: projects = [], isLoading } = useQuery<Project[]>({
    queryKey: ["/api/admin/projects"],
  });

  const { data: landings = [] } = useQuery<Landing[]>({
    queryKey: ["/api/admin/landings"],
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/admin/projects", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/projects"] });
      toast({ title: "Project created" });
      setIsDialogOpen(false);
      setSelectedLandingId("");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => apiRequest("PATCH", `/api/admin/projects/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/projects"] });
      toast({ title: "Project updated" });
      setIsDialogOpen(false);
      setEditingProject(null);
      setSelectedLandingId("");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/admin/projects/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/projects"] });
      toast({ title: "Project deleted" });
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name"),
      slug: formData.get("slug"),
      url: formData.get("url") || null,
      description: formData.get("description") || null,
      status: selectedStatus,
      landingId: selectedLandingId && selectedLandingId !== "none" ? selectedLandingId : null,
      sortOrder: parseInt(formData.get("sortOrder") as string) || 0,
    };

    if (editingProject) {
      updateMutation.mutate({ id: editingProject.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const openEditDialog = (project: Project) => {
    setEditingProject(project);
    setSelectedLandingId(project.landingId || "");
    setSelectedStatus(project.status);
    setIsDialogOpen(true);
  };

  const openAddDialog = () => {
    setEditingProject(null);
    setSelectedLandingId("");
    setSelectedStatus("active");
    setIsDialogOpen(true);
  };

  const getLandingName = (landingId: string | null) => {
    if (!landingId) return "-";
    const landing = landings.find(l => l.id === landingId);
    return landing?.title || "-";
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold">Projects</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openAddDialog} data-testid="button-add-project">
              <Plus className="h-4 w-4 mr-2" />
              Add Project
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingProject ? "Edit Project" : "Add Project"}</DialogTitle>
              <DialogDescription>Fill in the project details below.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" name="name" defaultValue={editingProject?.name || ""} required data-testid="input-project-name" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">Slug</Label>
                <Input id="slug" name="slug" defaultValue={editingProject?.slug || ""} required data-testid="input-project-slug" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="url">URL</Label>
                <Input id="url" name="url" defaultValue={editingProject?.url || ""} data-testid="input-project-url" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" name="description" defaultValue={editingProject?.description || ""} data-testid="input-project-description" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="landing">Landing</Label>
                <Select value={selectedLandingId} onValueChange={setSelectedLandingId}>
                  <SelectTrigger data-testid="select-project-landing">
                    <SelectValue placeholder="Select a landing (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {landings.map((landing) => (
                      <SelectItem key={landing.id} value={landing.id}>{landing.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                    <SelectTrigger data-testid="select-project-status">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sortOrder">Sort Order</Label>
                  <Input id="sortOrder" name="sortOrder" type="number" defaultValue={editingProject?.sortOrder || 0} data-testid="input-project-order" />
                </div>
              </div>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-save-project">
                {editingProject ? "Update" : "Create"}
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
                <TableHead>Name</TableHead>
                <TableHead>Landing</TableHead>
                <TableHead>URL</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">No projects yet.</TableCell>
                </TableRow>
              ) : (
                projects.map((project) => (
                  <TableRow key={project.id} data-testid={`row-project-${project.id}`}>
                    <TableCell className="font-medium">{project.name}</TableCell>
                    <TableCell>{getLandingName(project.landingId)}</TableCell>
                    <TableCell>
                      {project.url && (
                        <a href={project.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-primary">
                          <ExternalLink className="h-3 w-3" />
                          Link
                        </a>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={project.status === "active" ? "default" : "secondary"}>{project.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => openEditDialog(project)} data-testid={`button-edit-project-${project.id}`}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(project.id)} data-testid={`button-delete-project-${project.id}`}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}

function FeedbackSection() {
  const { toast } = useToast();
  const { data: feedback = [], isLoading } = useQuery<Feedback[]>({
    queryKey: ["/api/admin/feedback"],
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => apiRequest("PATCH", `/api/admin/feedback/${id}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/feedback"] });
      toast({ title: "Feedback status updated" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/admin/feedback/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/feedback"] });
      toast({ title: "Feedback deleted" });
    },
  });

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "new": return "default";
      case "reviewed": return "secondary";
      case "resolved": return "outline";
      default: return "secondary";
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Feedback</h1>
      {isLoading ? (
        <div>Loading...</div>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Message</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {feedback.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">No feedback yet.</TableCell>
                </TableRow>
              ) : (
                feedback.map((item) => (
                  <TableRow key={item.id} data-testid={`row-feedback-${item.id}`}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>{item.email}</TableCell>
                    <TableCell className="max-w-xs truncate" title={item.message}>{item.message}</TableCell>
                    <TableCell>
                      <Select
                        value={item.status}
                        onValueChange={(value) => updateStatusMutation.mutate({ id: item.id, status: value })}
                      >
                        <SelectTrigger className="w-28" data-testid={`select-status-${item.id}`}>
                          <Badge variant={getStatusBadgeVariant(item.status)}>{item.status}</Badge>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="new">new</SelectItem>
                          <SelectItem value="reviewed">reviewed</SelectItem>
                          <SelectItem value="resolved">resolved</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(item.id)} data-testid={`button-delete-feedback-${item.id}`}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}

function AnnouncementsSection() {
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: announcements = [], isLoading } = useQuery<Announcement[]>({
    queryKey: ["/api/admin/announcements"],
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/admin/announcements", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/announcements"] });
      queryClient.invalidateQueries({ queryKey: ["/api/announcements"] });
      toast({ title: "Announcement created" });
      setIsDialogOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => apiRequest("PATCH", `/api/admin/announcements/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/announcements"] });
      queryClient.invalidateQueries({ queryKey: ["/api/announcements"] });
      toast({ title: "Announcement updated" });
      setIsDialogOpen(false);
      setEditingAnnouncement(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/admin/announcements/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/announcements"] });
      queryClient.invalidateQueries({ queryKey: ["/api/announcements"] });
      toast({ title: "Announcement deleted" });
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      title: formData.get("title"),
      body: formData.get("body"),
      isPublished: formData.get("isPublished") === "on",
    };

    if (editingAnnouncement) {
      updateMutation.mutate({ id: editingAnnouncement.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold">Announcements</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingAnnouncement(null)} data-testid="button-add-announcement">
              <Plus className="h-4 w-4 mr-2" />
              Add Announcement
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingAnnouncement ? "Edit Announcement" : "Add Announcement"}</DialogTitle>
              <DialogDescription>Create announcements to display on your site.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" defaultValue={editingAnnouncement?.title || ""} required data-testid="input-announcement-title" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="body">Body</Label>
                <Textarea id="body" name="body" defaultValue={editingAnnouncement?.body || ""} required data-testid="input-announcement-body" />
              </div>
              <div className="flex items-center gap-2">
                <Switch id="isPublished" name="isPublished" defaultChecked={editingAnnouncement?.isPublished ?? false} data-testid="switch-published" />
                <Label htmlFor="isPublished">Published</Label>
              </div>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-save-announcement">
                {editingAnnouncement ? "Update" : "Create"}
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
                <TableHead>Body</TableHead>
                <TableHead>Published</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {announcements.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">No announcements yet.</TableCell>
                </TableRow>
              ) : (
                announcements.map((item) => (
                  <TableRow key={item.id} data-testid={`row-announcement-${item.id}`}>
                    <TableCell className="font-medium">{item.title}</TableCell>
                    <TableCell className="max-w-xs truncate">{item.body}</TableCell>
                    <TableCell>
                      <Badge variant={item.isPublished ? "default" : "secondary"}>
                        {item.isPublished ? "Published" : "Draft"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => { setEditingAnnouncement(item); setIsDialogOpen(true); }} data-testid={`button-edit-announcement-${item.id}`}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(item.id)} data-testid={`button-delete-announcement-${item.id}`}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}

function SettingsSection() {
  const { toast } = useToast();
  const [settings, setSettings] = useState<Record<string, string>>({
    siteName: "",
    siteDescription: "",
    footerText: "",
    twitterUrl: "",
    facebookUrl: "",
    instagramUrl: "",
    linkedinUrl: "",
    metaTitle: "",
    metaDescription: "",
  });

  const { data: savedSettings = [], isLoading } = useQuery<SiteSetting[]>({
    queryKey: ["/api/admin/settings"],
  });

  useEffect(() => {
    if (savedSettings.length > 0) {
      const settingsMap: Record<string, string> = {};
      savedSettings.forEach(s => {
        settingsMap[s.key] = s.value;
      });
      setSettings(prev => ({ ...prev, ...settingsMap }));
    }
  }, [savedSettings]);

  const saveMutation = useMutation({
    mutationFn: (data: { key: string; value: string }[]) => apiRequest("POST", "/api/admin/settings", { settings: data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/settings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({ title: "Settings saved" });
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const settingsArray = Object.entries(settings).map(([key, value]) => ({ key, value }));
    saveMutation.mutate(settingsArray);
  };

  const updateSetting = (key: string, value: string) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Settings</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>General</CardTitle>
            <CardDescription>Basic site information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="siteName">Site Name</Label>
              <Input
                id="siteName"
                value={settings.siteName}
                onChange={(e) => updateSetting("siteName", e.target.value)}
                placeholder="dewdew-hub"
                data-testid="input-site-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="siteDescription">Site Description</Label>
              <Textarea
                id="siteDescription"
                value={settings.siteDescription}
                onChange={(e) => updateSetting("siteDescription", e.target.value)}
                placeholder="A multi-business hub platform"
                data-testid="input-site-description"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="footerText">Footer Text</Label>
              <Input
                id="footerText"
                value={settings.footerText}
                onChange={(e) => updateSetting("footerText", e.target.value)}
                placeholder="2024 dewdew. All rights reserved."
                data-testid="input-footer-text"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Social Links</CardTitle>
            <CardDescription>Your social media profiles</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="twitterUrl">Twitter/X URL</Label>
                <Input
                  id="twitterUrl"
                  value={settings.twitterUrl}
                  onChange={(e) => updateSetting("twitterUrl", e.target.value)}
                  placeholder="https://twitter.com/yourhandle"
                  data-testid="input-twitter-url"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="facebookUrl">Facebook URL</Label>
                <Input
                  id="facebookUrl"
                  value={settings.facebookUrl}
                  onChange={(e) => updateSetting("facebookUrl", e.target.value)}
                  placeholder="https://facebook.com/yourpage"
                  data-testid="input-facebook-url"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="instagramUrl">Instagram URL</Label>
                <Input
                  id="instagramUrl"
                  value={settings.instagramUrl}
                  onChange={(e) => updateSetting("instagramUrl", e.target.value)}
                  placeholder="https://instagram.com/yourprofile"
                  data-testid="input-instagram-url"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="linkedinUrl">LinkedIn URL</Label>
                <Input
                  id="linkedinUrl"
                  value={settings.linkedinUrl}
                  onChange={(e) => updateSetting("linkedinUrl", e.target.value)}
                  placeholder="https://linkedin.com/company/yourcompany"
                  data-testid="input-linkedin-url"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>SEO</CardTitle>
            <CardDescription>Search engine optimization settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="metaTitle">Meta Title</Label>
              <Input
                id="metaTitle"
                value={settings.metaTitle}
                onChange={(e) => updateSetting("metaTitle", e.target.value)}
                placeholder="dewdew-hub | Multi-Business Platform"
                data-testid="input-meta-title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="metaDescription">Meta Description</Label>
              <Textarea
                id="metaDescription"
                value={settings.metaDescription}
                onChange={(e) => updateSetting("metaDescription", e.target.value)}
                placeholder="Discover our diverse range of business solutions..."
                data-testid="input-meta-description"
              />
            </div>
          </CardContent>
        </Card>

        <Button type="submit" disabled={saveMutation.isPending} data-testid="button-save-settings">
          {saveMutation.isPending ? "Saving..." : "Save Settings"}
        </Button>
      </form>
    </div>
  );
}
