import { useSites, useCreateSite, useDeleteSite } from "@/hooks/use-sites";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Settings, Plus, Trash2, MapPin, Loader2 } from "lucide-react";
import { useState } from "react";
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

export function ManageSitesDialog() {
  const [open, setOpen] = useState(false);
  const [newSiteName, setNewSiteName] = useState("");
  const { toast } = useToast();
  const { data: sites, isLoading } = useSites();
  const createSite = useCreateSite();
  const deleteSite = useDeleteSite();

  const handleAddSite = () => {
    if (!newSiteName.trim()) {
      toast({ title: "Please enter a site name", variant: "destructive" });
      return;
    }

    createSite.mutate({ name: newSiteName.trim() }, {
      onSuccess: () => {
        toast({ title: "Site added successfully" });
        setNewSiteName("");
      },
      onError: (error) => {
        toast({ title: error.message, variant: "destructive" });
      },
    });
  };

  const handleDeleteSite = (id: number) => {
    deleteSite.mutate(id, {
      onSuccess: () => {
        toast({ title: "Site removed" });
      },
      onError: (error) => {
        toast({ title: error.message, variant: "destructive" });
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" data-testid="button-manage-sites">
          <Settings className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-2xl border-none shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display text-primary">Manage Locations</DialogTitle>
          <DialogDescription>
            Add or remove tuition center locations.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 mt-4">
          <div className="flex gap-2">
            <Input
              placeholder="New location name"
              data-testid="input-new-site"
              value={newSiteName}
              onChange={(e) => setNewSiteName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddSite()}
              className="rounded-xl border-border/50"
            />
            <Button 
              onClick={handleAddSite} 
              data-testid="button-add-site"
              disabled={createSite.isPending}
              size="icon"
            >
              {createSite.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
            </Button>
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">Current Locations</h4>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : sites?.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No locations yet. Add your first location above.
              </p>
            ) : (
              <div className="space-y-2">
                {sites?.map((site) => (
                  <div
                    key={site.id}
                    className="flex items-center justify-between p-3 bg-muted/50 rounded-xl"
                  >
                    <div className="flex items-center gap-3">
                      <MapPin className="h-4 w-4 text-primary" />
                      <span className="font-medium">{site.name}</span>
                    </div>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          data-testid={`button-delete-site-${site.id}`}
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete location?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete "{site.name}"? You cannot delete a location that has batches assigned to it.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => handleDeleteSite(site.id)}
                            className="bg-destructive hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
