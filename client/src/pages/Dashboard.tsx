import { useBatches, useDeleteBatch } from "@/hooks/use-batches";
import { useSites } from "@/hooks/use-sites";
import { useAuth } from "@/hooks/use-auth";
import { CreateBatchDialog } from "@/components/CreateBatchDialog";
import { ManageSitesDialog } from "@/components/ManageSitesDialog";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Loader2, Users, ChevronRight, BookOpen, Trash2, MapPin, User, LogOut, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export default function Dashboard() {
  const { data: batches, isLoading, error } = useBatches();
  const { data: sites } = useSites();
  const { user, logout } = useAuth();
  const deleteBatch = useDeleteBatch();
  const { toast } = useToast();
  const [siteFilter, setSiteFilter] = useState<string>("all");

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      toast({ title: "Failed to logout", variant: "destructive" });
    }
  };

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteBatch.mutate(id, {
      onSuccess: () => toast({ title: "Batch removed" }),
      onError: () => toast({ title: "Failed to remove batch", variant: "destructive" }),
    });
  };

  const filteredBatches = batches?.filter(batch => 
    siteFilter === "all" || batch.site === siteFilter
  );

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-4 text-center">
        <p className="text-destructive font-semibold">Failed to load batches</p>
        <Button variant="outline" onClick={() => window.location.reload()}>Retry</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="h-64 bg-gradient-to-br from-primary/5 via-primary/10 to-accent/5 absolute top-0 left-0 right-0 -z-10" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground tracking-tight">
                Student Progress Tracker
              </h1>
            </div>
            <p className="text-lg text-muted-foreground max-w-2xl">
              Welcome, {user?.name}. Organize your tuition classes by batch, track student progress, and record observations.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link href={`/portal/${user?.id}`}>
              <Button variant="outline" data-testid="link-student-portal" className="gap-2">
                <User className="h-4 w-4" />
                Student Portal
              </Button>
            </Link>
            <CreateBatchDialog />
            <Link href="/settings">
              <Button variant="ghost" size="icon" data-testid="button-settings">
                <Settings className="h-4 w-4" />
              </Button>
            </Link>
            <Button variant="ghost" size="icon" onClick={handleLogout} data-testid="button-logout">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </header>

        <div className="flex flex-wrap items-center gap-4 mb-8">
          <span className="text-sm font-medium text-muted-foreground">Filter by site:</span>
          <Select value={siteFilter} onValueChange={setSiteFilter}>
            <SelectTrigger data-testid="select-site-filter" className="w-[180px] rounded-xl">
              <SelectValue placeholder="All Sites" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Sites</SelectItem>
              {sites?.map((site) => (
                <SelectItem key={site.id} value={site.name}>{site.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <ManageSitesDialog />
        </div>

        {filteredBatches?.length === 0 ? (
          <div className="text-center py-20 bg-card rounded-3xl border border-dashed border-border/60">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <BookOpen className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No batches yet</h3>
            <p className="text-muted-foreground mb-6">Create your first batch to start organizing students.</p>
            <CreateBatchDialog />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBatches?.map((batch, i) => (
              <motion.div
                key={batch.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
              >
                <Link href={`/batch/${batch.id}`} className="group block h-full" data-testid={`link-batch-${batch.id}`}>
                  <div className="h-full bg-card hover:bg-paper rounded-2xl p-6 border border-border/60 hover:border-primary/50 shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent opacity-0 group-hover:opacity-100 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 pointer-events-none" />
                    
                    <div className="flex justify-between items-start mb-6">
                      <div className="bg-primary/10 p-3 rounded-xl group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                        <Users className="h-6 w-6" />
                      </div>
                      
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive -mr-2 -mt-2">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent onClick={(e) => e.stopPropagation()}>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete batch?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete "{batch.name}"? This will remove all students in this batch.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction 
                                onClick={(e) => handleDelete(batch.id, e as unknown as React.MouseEvent)}
                                className="bg-destructive hover:bg-destructive/90"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h3 className="text-xl font-bold group-hover:text-primary transition-colors">
                        {batch.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary" className="text-xs">
                          {batch.subject}
                        </Badge>
                        <Badge variant="outline" className="text-xs flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {batch.site}
                        </Badge>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-border/50 flex items-center justify-between text-sm text-muted-foreground group-hover:text-primary/80 transition-colors">
                      <span className="font-medium">View Students</span>
                      <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
