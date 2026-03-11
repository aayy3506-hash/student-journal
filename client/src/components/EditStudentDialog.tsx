import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertStudentSchema, type Student } from "@shared/schema";
import { useUpdateStudent } from "@/hooks/use-students";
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
import { Pencil } from "lucide-react";
import { useState, useEffect } from "react";
import { z } from "zod";

interface EditStudentDialogProps {
  student: Student;
}

export function EditStudentDialog({ student }: EditStudentDialogProps) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const updateStudent = useUpdateStudent();
  const { data: batches } = useBatches();
  
  const form = useForm<z.infer<typeof insertStudentSchema>>({
    resolver: zodResolver(insertStudentSchema),
    defaultValues: {
      name: student.name,
      grade: student.grade || "",
      batchId: student.batchId,
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        name: student.name,
        grade: student.grade || "",
        batchId: student.batchId,
      });
    }
  }, [open, student, form]);

  const onSubmit = (data: z.infer<typeof insertStudentSchema>) => {
    updateStudent.mutate({ id: student.id, data }, {
      onSuccess: () => {
        toast({ title: "Success", description: "Student updated successfully" });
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
        <Button variant="ghost" size="icon" data-testid="button-edit-student" className="h-8 w-8">
          <Pencil className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-2xl border-none shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display text-primary">Edit Student</DialogTitle>
          <DialogDescription>
            Update student details or move them to a different batch.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-4">
          <div className="space-y-2">
            <Label htmlFor="edit-student-name">Full Name</Label>
            <Input
              id="edit-student-name"
              data-testid="input-edit-student-name"
              className="rounded-xl border-border/50"
              {...form.register("name")}
            />
            {form.formState.errors.name && (
              <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-student-grade">Grade / Level</Label>
            <Input
              id="edit-student-grade"
              data-testid="input-edit-student-grade"
              placeholder="e.g. Sec 4"
              className="rounded-xl border-border/50"
              {...form.register("grade")}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-student-batch">Batch / Class</Label>
            <Select 
              onValueChange={(value) => form.setValue("batchId", parseInt(value))} 
              defaultValue={student.batchId.toString()}
            >
              <SelectTrigger data-testid="select-edit-student-batch" className="rounded-xl border-border/50">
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
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button 
              type="submit" 
              data-testid="button-submit-edit-student"
              disabled={updateStudent.isPending}
              className="rounded-xl"
            >
              {updateStudent.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
