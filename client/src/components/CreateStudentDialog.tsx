import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertStudentSchema } from "@shared/schema";
import { useCreateStudent } from "@/hooks/use-students";
import { useBatches } from "@/hooks/use-batches";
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
import { useState, useEffect } from "react";
import { z } from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

interface CreateStudentDialogProps {
  batchId?: number;
}

export function CreateStudentDialog({ batchId }: CreateStudentDialogProps) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const createStudent = useCreateStudent();
  const { data: batches } = useBatches();
  const queryClient = useQueryClient();
  
  const form = useForm<z.infer<typeof insertStudentSchema>>({
    resolver: zodResolver(insertStudentSchema),
    defaultValues: {
      name: "",
      grade: "",
      batchId: batchId || 0,
    },
  });

  useEffect(() => {
    if (batchId) {
      form.setValue("batchId", batchId);
    }
  }, [batchId, form]);

  const onSubmit = (data: z.infer<typeof insertStudentSchema>) => {
    createStudent.mutate(data, {
      onSuccess: () => {
        toast({ title: "Success", description: "Student added successfully" });
        setOpen(false);
        form.reset({ name: "", grade: "", batchId: batchId || 0 });
        if (batchId) {
          queryClient.invalidateQueries({ queryKey: [api.batches.get.path, batchId] });
        }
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
        <Button data-testid="button-create-student" className="gap-2 shadow-lg shadow-primary/25">
          <Plus className="h-4 w-4" /> Add Student
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-2xl border-none shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display text-primary">Add New Student</DialogTitle>
          <DialogDescription>
            Add a student to track their progress.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              data-testid="input-student-name"
              placeholder="e.g. Alice Tan"
              className="rounded-xl border-border/50"
              {...form.register("name")}
            />
            {form.formState.errors.name && (
              <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="grade">Grade / Level (Optional)</Label>
            <Input
              id="grade"
              data-testid="input-student-grade"
              placeholder="e.g. Sec 4, Sec 3"
              className="rounded-xl border-border/50"
              {...form.register("grade")}
            />
          </div>
          {!batchId && (
            <div className="space-y-2">
              <Label htmlFor="batch">Batch</Label>
              <Select 
                onValueChange={(value) => form.setValue("batchId", parseInt(value))} 
                defaultValue={form.getValues("batchId")?.toString()}
              >
                <SelectTrigger data-testid="select-student-batch" className="rounded-xl border-border/50">
                  <SelectValue placeholder="Select batch" />
                </SelectTrigger>
                <SelectContent>
                  {batches?.map((batch) => (
                    <SelectItem key={batch.id} value={batch.id.toString()}>
                      {batch.name} ({batch.site})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.batchId && (
                <p className="text-sm text-destructive">Please select a batch</p>
              )}
            </div>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button 
              type="submit" 
              data-testid="button-submit-student"
              disabled={createStudent.isPending}
              className="rounded-xl"
            >
              {createStudent.isPending ? "Adding..." : "Add Student"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
