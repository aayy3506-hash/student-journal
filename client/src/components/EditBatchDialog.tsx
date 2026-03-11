import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { type Batch } from "@shared/schema";
import { useUpdateBatch } from "@/hooks/use-batches";
import { useSites } from "@/hooks/use-sites";
import { useSubjects } from "@/hooks/use-subjects";
import { useLevels } from "@/hooks/use-levels";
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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Pencil } from "lucide-react";
import { useState, useEffect } from "react";
import { z } from "zod";

const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
  subject: z.string().min(1, "Subject is required"),
  site: z.string().min(1, "Site is required"),
  level: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface EditBatchDialogProps {
  batch: Batch;
}

export function EditBatchDialog({ batch }: EditBatchDialogProps) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const updateBatch = useUpdateBatch();
  const { data: sites } = useSites();
  const { data: subjects } = useSubjects();
  const { data: levels } = useLevels();
  
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: batch.name,
      subject: batch.subject,
      site: batch.site,
      level: batch.level || "",
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        name: batch.name,
        subject: batch.subject,
        site: batch.site,
        level: batch.level || "",
      });
    }
  }, [open, batch, form]);

  const onSubmit = (data: FormData) => {
    updateBatch.mutate({ id: batch.id, data }, {
      onSuccess: () => {
        toast({ title: "Success", description: "Batch updated successfully" });
        setOpen(false);
      },
      onError: (error) => {
        toast({ 
          title: "Error", 
          description: error.message, 
          variant: "destructive" 
        });
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" data-testid="button-edit-batch">
          <Pencil className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-2xl border-none shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display text-primary">Edit Batch</DialogTitle>
          <DialogDescription>
            Update the batch details.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-4">
          <div className="space-y-2">
            <Label htmlFor="edit-name">Batch Name</Label>
            <Input
              id="edit-name"
              data-testid="input-edit-batch-name"
              className="rounded-xl border-border/50"
              {...form.register("name")}
            />
            {form.formState.errors.name && (
              <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-subject">Subject</Label>
            <Select onValueChange={(value) => form.setValue("subject", value)} defaultValue={batch.subject}>
              <SelectTrigger data-testid="select-edit-batch-subject" className="rounded-xl border-border/50">
                <SelectValue placeholder="Select subject" />
              </SelectTrigger>
              <SelectContent>
                {subjects?.map((subject) => (
                  <SelectItem key={subject.id} value={subject.name}>{subject.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.subject && (
              <p className="text-sm text-destructive">{form.formState.errors.subject.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-level">Level (Optional)</Label>
            <Select onValueChange={(value) => form.setValue("level", value)} defaultValue={batch.level || ""}>
              <SelectTrigger data-testid="select-edit-batch-level" className="rounded-xl border-border/50">
                <SelectValue placeholder="Select level" />
              </SelectTrigger>
              <SelectContent>
                {levels?.map((level) => (
                  <SelectItem key={level.id} value={level.name}>{level.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-site">Site / Location</Label>
            <Select onValueChange={(value) => form.setValue("site", value)} defaultValue={batch.site}>
              <SelectTrigger data-testid="select-edit-batch-site" className="rounded-xl border-border/50">
                <SelectValue placeholder="Select site" />
              </SelectTrigger>
              <SelectContent>
                {sites?.map((site) => (
                  <SelectItem key={site.id} value={site.name}>{site.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.site && (
              <p className="text-sm text-destructive">{form.formState.errors.site.message}</p>
            )}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button 
              type="submit" 
              data-testid="button-submit-edit-batch"
              disabled={updateBatch.isPending}
              className="rounded-xl"
            >
              {updateBatch.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
