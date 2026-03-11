import { useBatch, useDeleteBatch } from "@/hooks/use-batches";
import { useDeleteStudent } from "@/hooks/use-students";
import { Link, useRoute, useLocation } from "wouter";
import { Loader2, ArrowLeft, User, MapPin, BookOpen, Trash2, ChevronRight, Pencil, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { EditBatchDialog } from "@/components/EditBatchDialog";
import { EditStudentDialog } from "@/components/EditStudentDialog";
import { CreateStudentDialog } from "@/components/CreateStudentDialog";
import { BulkImportStudentsDialog } from "@/components/BulkImportStudentsDialog";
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
import { useToast } from "@/hooks/use-toast";

export default function BatchDetail() {
  const [, params] = useRoute("/batch/:id");
  const [, setLocation] = useLocation();
  const id = params ? parseInt(params.id) : 0;
  const { data: batch, isLoading, error } = useBatch(id);
  const deleteBatch = useDeleteBatch();
  const deleteStudent = useDeleteStudent();
  const { toast } = useToast();

  const handleDeleteBatch = () => {
    deleteBatch.mutate(id, {
      onSuccess: () => {
        toast({ title: "Batch deleted" });
        setLocation("/");
      },
      onError: () => toast({ title: "Failed to delete batch", variant: "destructive" }),
    });
  };

  const handleDeleteStudent = (studentId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteStudent.mutate(studentId, {
      onSuccess: () => toast({ title: "Student removed" }),
      onError: () => toast({ title: "Failed to remove student", variant: "destructive" }),
    });
  };

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !batch) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-4 text-center">
        <p className="text-destructive font-semibold">Batch not found</p>
        <Link href="/">
          <Button variant="outline">Back to Dashboard</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="fixed top-0 right-0 w-1/3 h-screen bg-gradient-to-l from-primary/5 to-transparent pointer-events-none -z-10" />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-8 transition-colors">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
        </Link>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div className="flex items-start gap-5">
            <div className="h-16 w-16 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 text-white shrink-0">
              <BookOpen className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-2">
                {batch.name}
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <Badge variant="secondary">{batch.subject}</Badge>
                <Badge variant="outline" className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {batch.site}
                </Badge>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <EditBatchDialog batch={batch} />
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="icon" data-testid="button-delete-batch">
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete batch?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete "{batch.name}"? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction 
                    onClick={handleDeleteBatch}
                    className="bg-destructive hover:bg-destructive/90"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <BulkImportStudentsDialog batchId={batch.id} />
            <CreateStudentDialog batchId={batch.id} />
          </div>
        </div>

        <div className="relative">
          <div className="flex items-center gap-4 mb-8">
            <h2 className="text-xl font-bold text-foreground">Students ({batch.students?.length || 0})</h2>
            <div className="h-px bg-border flex-1" />
          </div>

          {batch.students?.length === 0 ? (
            <div className="text-center py-16 bg-card rounded-2xl border border-dashed border-border/60">
              <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="h-7 w-7 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No students in this batch</h3>
              <p className="text-muted-foreground mb-6">Add your first student to start tracking their progress.</p>
              <CreateStudentDialog batchId={batch.id} />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {batch.students?.map((student, i) => (
                <motion.div
                  key={student.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.05 }}
                >
                  <Link href={`/student/${student.id}`} className="group block" data-testid={`link-student-${student.id}`}>
                    <div className="bg-card hover:bg-paper rounded-xl p-5 border border-border/60 hover:border-primary/50 shadow-sm hover:shadow-lg transition-all duration-300 relative overflow-hidden">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="bg-primary/10 p-2.5 rounded-lg group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                            <User className="h-5 w-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold group-hover:text-primary transition-colors">
                                {student.name}
                              </h3>
                              {(student as any).weeklyStudyTime > 0 && (
                                <Badge variant="secondary" className="flex items-center gap-1 text-xs">
                                  <Clock className="h-3 w-3" />
                                  {Math.floor((student as any).weeklyStudyTime / 60) > 0 
                                    ? `${Math.floor((student as any).weeklyStudyTime / 60)}h ${(student as any).weeklyStudyTime % 60}m`
                                    : `${(student as any).weeklyStudyTime}m`
                                  } this week
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {student.grade || "No grade assigned"}
                              {(student as any).totalStudyTime > 0 && (
                                <span className="ml-2 text-muted-foreground/70">
                                  ({Math.floor((student as any).totalStudyTime / 60) > 0 
                                    ? `${Math.floor((student as any).totalStudyTime / 60)}h ${(student as any).totalStudyTime % 60}m`
                                    : `${(student as any).totalStudyTime}m`
                                  } total)
                                </span>
                              )}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                            <EditStudentDialog student={student} />
                          </div>
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent onClick={(e) => e.stopPropagation()}>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Remove student?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to remove {student.name}? This will delete all their journal entries.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction 
                                    onClick={(e) => handleDeleteStudent(student.id, e as unknown as React.MouseEvent)}
                                    className="bg-destructive hover:bg-destructive/90"
                                  >
                                    Remove
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                          <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
