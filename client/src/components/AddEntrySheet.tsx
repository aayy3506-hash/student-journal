import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertEntrySchema } from "@shared/schema";
import type { Subject } from "@shared/schema";
import { useCreateEntry } from "@/hooks/use-journal";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PenLine, Loader2 } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface AddEntrySheetProps {
  studentId: number;
  studentName: string;
}

const STUDY_DURATIONS = [
  { value: 15, label: "15 minutes" },
  { value: 30, label: "30 minutes" },
  { value: 45, label: "45 minutes" },
  { value: 60, label: "1 hour" },
  { value: 75, label: "1 hour 15 minutes" },
  { value: 90, label: "1 hour 30 minutes" },
  { value: 105, label: "1 hour 45 minutes" },
  { value: 120, label: "2 hours" },
  { value: 135, label: "2 hours 15 minutes" },
  { value: 150, label: "2 hours 30 minutes" },
];

export function AddEntrySheet({ studentId, studentName }: AddEntrySheetProps) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const createEntry = useCreateEntry();
  
  const { data: subjects = [] } = useQuery<Subject[]>({
    queryKey: ["/api/subjects"],
  });

  const form = useForm<z.infer<typeof insertEntrySchema>>({
    resolver: zodResolver(insertEntrySchema),
    defaultValues: {
      studentId,
      subject: "",
      content: "",
      studyDuration: undefined,
    },
  });

  const onSubmit = (data: z.infer<typeof insertEntrySchema>) => {
    createEntry.mutate(data, {
      onSuccess: () => {
        toast({ title: "Entry Recorded", description: "Journal entry saved successfully." });
        setOpen(false);
        form.reset({ studentId, subject: "", content: "", studyDuration: undefined });
      },
      onError: (error) => {
        toast({ 
          title: "Failed to save", 
          description: error.message, 
          variant: "destructive" 
        });
      },
    });
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button size="sm" className="gap-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 shadow-none hover:shadow-sm transition-all border border-primary/10">
          <PenLine className="h-4 w-4" /> Log Entry
        </Button>
      </SheetTrigger>
      <SheetContent className="sm:max-w-md border-l border-border/50 shadow-2xl">
        <SheetHeader className="mb-6">
          <SheetTitle className="text-2xl font-display text-primary">New Journal Entry</SheetTitle>
          <SheetDescription>
            Recording progress for <span className="font-semibold text-foreground">{studentName}</span>
          </SheetDescription>
        </SheetHeader>
        
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <input type="hidden" {...form.register("studentId", { valueAsNumber: true })} />
          
          <div className="space-y-2">
            <Label>Subject Area <span className="text-destructive">*</span></Label>
            <Select 
              onValueChange={(val) => form.setValue("subject", val)} 
              defaultValue={form.getValues("subject")}
            >
              <SelectTrigger className="w-full rounded-xl h-12 border-border/50">
                <SelectValue placeholder="Select a subject" />
              </SelectTrigger>
              <SelectContent>
                {subjects.map((s) => (
                  <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.subject && (
              <p className="text-sm text-destructive">{form.formState.errors.subject.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Study Duration <span className="text-destructive">*</span></Label>
            <Select 
              onValueChange={(val) => form.setValue("studyDuration", parseInt(val))} 
              defaultValue={form.getValues("studyDuration")?.toString()}
            >
              <SelectTrigger className="w-full rounded-xl h-12 border-border/50">
                <SelectValue placeholder="Select duration" />
              </SelectTrigger>
              <SelectContent>
                {STUDY_DURATIONS.map((d) => (
                  <SelectItem key={d.value} value={d.value.toString()}>{d.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.studyDuration && (
              <p className="text-sm text-destructive">{form.formState.errors.studyDuration.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">Observations & Notes <span className="text-destructive">*</span></Label>
            <Textarea
              id="content"
              placeholder="What did the student accomplish today?"
              className="min-h-[200px] rounded-xl border-border/50 resize-none p-4 text-base focus:ring-primary/20"
              {...form.register("content")}
            />
            {form.formState.errors.content && (
              <p className="text-sm text-destructive">{form.formState.errors.content.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-3 pt-4">
            <Button 
              type="submit" 
              disabled={createEntry.isPending}
              className="w-full h-12 rounded-xl text-lg font-medium shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all"
            >
              {createEntry.isPending ? (
                <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Saving...</>
              ) : (
                "Save Entry"
              )}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
