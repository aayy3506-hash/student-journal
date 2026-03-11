import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { api } from "@shared/routes";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Users, Loader2 } from "lucide-react";

interface BulkImportStudentsDialogProps {
  batchId: number;
}

export function BulkImportStudentsDialog({ batchId }: BulkImportStudentsDialogProps) {
  const [open, setOpen] = useState(false);
  const [namesText, setNamesText] = useState("");
  const [grade, setGrade] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const bulkCreateMutation = useMutation({
    mutationFn: async (data: { batchId: number; names: string[]; grade?: string }) => {
      const res = await apiRequest("POST", api.students.bulkCreate.path, data);
      return res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Success",
        description: `Added ${data.length} students successfully`,
      });
      setOpen(false);
      setNamesText("");
      setGrade("");
      queryClient.invalidateQueries({ queryKey: [api.batches.get.path, batchId] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const parseNames = (text: string): string[] => {
    return text
      .split(/[\n,]+/)
      .map(name => name.trim())
      .filter(name => name.length > 0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const names = parseNames(namesText);
    
    if (names.length === 0) {
      toast({
        title: "No names found",
        description: "Please enter at least one student name",
        variant: "destructive",
      });
      return;
    }

    bulkCreateMutation.mutate({
      batchId,
      names,
      grade: grade || undefined,
    });
  };

  const parsedNames = parseNames(namesText);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" data-testid="button-bulk-import-students" className="gap-2">
          <Users className="h-4 w-4" /> Import List
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] rounded-2xl border-none shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display text-primary">Import Students from List</DialogTitle>
          <DialogDescription>
            Paste a list of student names. Names can be separated by commas or new lines.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="space-y-2">
            <Label htmlFor="names">Student Names</Label>
            <Textarea
              id="names"
              data-testid="textarea-student-names"
              placeholder="Ivan&#10;Emily&#10;Dylan&#10;&#10;Or: Ivan, Emily, Dylan"
              className="min-h-[150px] rounded-xl border-border/50"
              value={namesText}
              onChange={(e) => setNamesText(e.target.value)}
            />
            {parsedNames.length > 0 && (
              <p className="text-sm text-muted-foreground">
                Found {parsedNames.length} name{parsedNames.length !== 1 ? "s" : ""}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="bulk-grade">Grade / Level (Optional - applies to all)</Label>
            <Input
              id="bulk-grade"
              data-testid="input-bulk-grade"
              placeholder="e.g. Sec 4"
              className="rounded-xl border-border/50"
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              type="submit"
              data-testid="button-submit-bulk-import"
              disabled={bulkCreateMutation.isPending || parsedNames.length === 0}
              className="rounded-xl"
            >
              {bulkCreateMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                `Add ${parsedNames.length} Student${parsedNames.length !== 1 ? "s" : ""}`
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
