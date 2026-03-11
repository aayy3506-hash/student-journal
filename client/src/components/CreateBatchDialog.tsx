import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateBatch } from "@/hooks/use-batches";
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
import { Plus } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
  subject: z.string().min(1, "Subject is required"),
  site: z.string().min(1, "Site is required"),
  level: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

export function CreateBatchDialog() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const createBatch = useCreateBatch();
  const { data: sites } = useSites();
  const { data: subjects } = useSubjects();
  const { data: levels } = useLevels();
  
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      subject: "",
      site: "",
      level: "",
    },
  });

  const onSubmit = (data: FormData) => {
    createBatch.mutate(data, {
      onSuccess: () => {
        toast({ title: "Success", description: "Batch created successfully" });
        setOpen(false);
        form.reset();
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
        <Button data-testid="button-create-batch" className="gap-2 shadow-lg shadow-primary/25">
          <Plus className="h-4 w-4" /> New Batch
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-2xl border-none shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display text-primary">Create New Batch</DialogTitle>
          <DialogDescription>
            Create a new class batch to organize students by subject and location.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-4">
          <div className="space-y-2">
            <Label htmlFor="name">Batch Name</Label>
            <Input
              id="name"
              data-testid="input-batch-name"
              placeholder="e.g. Chemistry 2025 Sec 4"
              className="rounded-xl border-border/50"
              {...form.register("name")}
            />
            {form.formState.errors.name && (
              <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="subject">Subject</Label>
            <Select onValueChange={(value) => form.setValue("subject", value)} defaultValue="">
              <SelectTrigger data-testid="select-batch-subject" className="rounded-xl border-border/50">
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
            <Label htmlFor="level">Level (Optional)</Label>
            <Select onValueChange={(value) => form.setValue("level", value)} defaultValue="">
              <SelectTrigger data-testid="select-batch-level" className="rounded-xl border-border/50">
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
            <Label htmlFor="site">Site / Location</Label>
            <Select onValueChange={(value) => form.setValue("site", value)} defaultValue="">
              <SelectTrigger data-testid="select-batch-site" className="rounded-xl border-border/50">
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
              data-testid="button-submit-batch"
              disabled={createBatch.isPending}
              className="rounded-xl"
            >
              {createBatch.isPending ? "Creating..." : "Create Batch"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
