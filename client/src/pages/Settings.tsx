import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";
import { ArrowLeft, Plus, Trash2, Loader2, BookOpen, MapPin, User, Eye, EyeOff, Key, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import type { Subject, Site, Batch } from "@shared/schema";

export default function Settings() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [newSubject, setNewSubject] = useState("");
  const [newSite, setNewSite] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const { data: subjects = [], isLoading: subjectsLoading } = useQuery<Subject[]>({
    queryKey: ["/api/subjects"],
  });

  const { data: sites = [], isLoading: sitesLoading } = useQuery<Site[]>({
    queryKey: ["/api/sites"],
  });

  const { data: batches = [], isLoading: batchesLoading } = useQuery<Batch[]>({
    queryKey: ["/api/batches"],
  });

  const [editingClassCode, setEditingClassCode] = useState<number | null>(null);
  const [classCodeValue, setClassCodeValue] = useState("");

  const createSubject = useMutation({
    mutationFn: async (name: string) => {
      return apiRequest("POST", "/api/subjects", { name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects"] });
      setNewSubject("");
      toast({ title: "Subject added", description: "New subject has been added successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to add subject", description: error.message, variant: "destructive" });
    },
  });

  const deleteSubject = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/subjects/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects"] });
      toast({ title: "Subject removed", description: "Subject has been removed successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to remove subject", description: error.message, variant: "destructive" });
    },
  });

  const createSite = useMutation({
    mutationFn: async (name: string) => {
      return apiRequest("POST", "/api/sites", { name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sites"] });
      setNewSite("");
      toast({ title: "Location added", description: "New location has been added successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to add location", description: error.message, variant: "destructive" });
    },
  });

  const deleteSite = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/sites/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sites"] });
      toast({ title: "Location removed", description: "Location has been removed successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to remove location", description: error.message, variant: "destructive" });
    },
  });

  const updateClassCode = useMutation({
    mutationFn: async ({ batchId, classCode }: { batchId: number; classCode: string }) => {
      return apiRequest("PATCH", `/api/batches/${batchId}`, { classCode: classCode.trim() || null });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/batches"] });
      setEditingClassCode(null);
      setClassCodeValue("");
      toast({ title: "Class code updated", description: "Class code has been updated successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to update class code", description: error.message, variant: "destructive" });
    },
  });

  const handleEditClassCode = (batch: Batch) => {
    setEditingClassCode(batch.id);
    setClassCodeValue(batch.classCode || "");
  };

  const handleSaveClassCode = (batchId: number) => {
    updateClassCode.mutate({ batchId, classCode: classCodeValue });
  };

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSubject.trim()) {
      createSubject.mutate(newSubject.trim());
    }
  };

  const handleAddSite = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSite.trim()) {
      createSite.mutate(newSite.trim());
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="fixed top-0 right-0 w-1/3 h-screen bg-gradient-to-l from-primary/5 to-transparent pointer-events-none -z-10" />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-8 transition-colors">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold text-foreground mb-2">Settings</h1>
          <p className="text-muted-foreground">Manage your account, subjects, and locations</p>
        </div>

        <div className="space-y-6">
          {/* Account Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Account
              </CardTitle>
              <CardDescription>
                Your account information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Email</label>
                <div className="p-3 bg-secondary/50 rounded-lg border border-border/50">
                  <span className="font-medium" data-testid="text-user-email">{user?.email || "Not available"}</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Password</label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 p-3 bg-secondary/50 rounded-lg border border-border/50">
                    <span className="font-medium font-mono" data-testid="text-user-password">
                      {showPassword ? "(Password hidden for security)" : "••••••••"}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowPassword(!showPassword)}
                    data-testid="button-toggle-password"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  For security reasons, your password cannot be displayed. Contact support if you need to reset it.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Subjects Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Subjects
              </CardTitle>
              <CardDescription>
                Add or remove subjects that students can select when logging journal entries.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddSubject} className="flex gap-2 mb-6">
                <Input
                  placeholder="Enter subject name..."
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  className="flex-1"
                  data-testid="input-new-subject"
                />
                <Button 
                  type="submit" 
                  disabled={!newSubject.trim() || createSubject.isPending}
                  data-testid="button-add-subject"
                >
                  {createSubject.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  Add
                </Button>
              </form>

              {subjectsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : subjects.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No subjects added yet. Add your first subject above.
                </p>
              ) : (
                <div className="space-y-2">
                  {subjects.map((subject) => (
                    <div
                      key={subject.id}
                      className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg border border-border/50"
                      data-testid={`subject-item-${subject.id}`}
                    >
                      <span className="font-medium">{subject.name}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteSubject.mutate(subject.id)}
                        disabled={deleteSubject.isPending}
                        className="text-muted-foreground hover:text-destructive"
                        data-testid={`button-delete-subject-${subject.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Locations Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Locations
              </CardTitle>
              <CardDescription>
                Manage the locations where your classes are held.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddSite} className="flex gap-2 mb-6">
                <Input
                  placeholder="Enter location name..."
                  value={newSite}
                  onChange={(e) => setNewSite(e.target.value)}
                  className="flex-1"
                  data-testid="input-new-site"
                />
                <Button 
                  type="submit" 
                  disabled={!newSite.trim() || createSite.isPending}
                  data-testid="button-add-site"
                >
                  {createSite.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  Add
                </Button>
              </form>

              {sitesLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : sites.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No locations added yet. Add your first location above.
                </p>
              ) : (
                <div className="space-y-2">
                  {sites.map((site) => (
                    <div
                      key={site.id}
                      className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg border border-border/50"
                      data-testid={`site-item-${site.id}`}
                    >
                      <span className="font-medium">{site.name}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteSite.mutate(site.id)}
                        disabled={deleteSite.isPending}
                        className="text-muted-foreground hover:text-destructive"
                        data-testid={`button-delete-site-${site.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Class Codes Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="h-5 w-5" />
                Class Codes
              </CardTitle>
              <CardDescription>
                Set access codes for each batch to prevent unauthorized entries. Students will need to enter this code to access the portal.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {batchesLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : batches.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No batches created yet. Create a batch from the dashboard first.
                </p>
              ) : (
                <div className="space-y-3">
                  {batches.map((batch) => (
                    <div
                      key={batch.id}
                      className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg border border-border/50"
                      data-testid={`batch-code-item-${batch.id}`}
                    >
                      <div className="flex-1">
                        <span className="font-medium">{batch.name}</span>
                        <span className="text-sm text-muted-foreground ml-2">({batch.subject})</span>
                      </div>
                      {editingClassCode === batch.id ? (
                        <div className="flex items-center gap-2">
                          <Input
                            value={classCodeValue}
                            onChange={(e) => setClassCodeValue(e.target.value)}
                            placeholder="Enter code..."
                            className="w-32 h-8"
                            data-testid={`input-class-code-${batch.id}`}
                          />
                          <Button
                            size="icon"
                            onClick={() => handleSaveClassCode(batch.id)}
                            disabled={updateClassCode.isPending}
                            className="h-8 w-8"
                            data-testid={`button-save-class-code-${batch.id}`}
                          >
                            {updateClassCode.isPending ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Check className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => { setEditingClassCode(null); setClassCodeValue(""); }}
                            className="h-8 w-8"
                          >
                            <ArrowLeft className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-mono bg-background px-2 py-1 rounded border border-border/50">
                            {batch.classCode || "(no code set)"}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditClassCode(batch)}
                            data-testid={`button-edit-class-code-${batch.id}`}
                          >
                            Edit
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
