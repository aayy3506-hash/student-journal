import { useStudent } from "@/hooks/use-students";
import { Link, useRoute } from "wouter";
import { Loader2, ArrowLeft, Calendar, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { JournalTimeline } from "@/components/JournalTimeline";
import { AddEntrySheet } from "@/components/AddEntrySheet";
import { format, startOfWeek, isAfter } from "date-fns";

function formatDuration(minutes: number): string {
  if (minutes === 0) return "0m";
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0 && mins > 0) return `${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h`;
  return `${mins}m`;
}

export default function StudentDetail() {
  const [, params] = useRoute("/student/:id");
  const id = params ? parseInt(params.id) : 0;
  const { data: student, isLoading, error } = useStudent(id);

  const monday = startOfWeek(new Date(), { weekStartsOn: 1 });
  
  const weeklyStudyTime = student?.entries?.reduce((sum, entry) => {
    if (isAfter(new Date(entry.date), monday)) {
      return sum + ((entry as any).studyDuration || 0);
    }
    return sum;
  }, 0) || 0;

  const totalStudyTime = student?.entries?.reduce((sum, entry) => {
    return sum + ((entry as any).studyDuration || 0);
  }, 0) || 0;

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-4 text-center">
        <p className="text-destructive font-semibold">Student not found</p>
        <Link href="/">
          <Button variant="outline">Back to Dashboard</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Decorative background element */}
      <div className="fixed top-0 right-0 w-1/3 h-screen bg-gradient-to-l from-primary/5 to-transparent pointer-events-none -z-10" />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation */}
        <Link href="/" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-8 transition-colors">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
        </Link>

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div className="flex items-start gap-5">
            <div className="h-16 w-16 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 text-white shrink-0">
              <UserCheck className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-2">
                {student.name}
              </h1>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="bg-secondary px-2.5 py-0.5 rounded-md font-medium text-secondary-foreground border border-secondary-foreground/10">
                  {student.grade || "Ungraded"}
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  Last active: {student.entries?.length > 0 
                    ? format(new Date(student.entries[0].date), "MMM d, yyyy")
                    : "Never"}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
             <AddEntrySheet studentId={student.id} studentName={student.name} />
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          <div className="bg-card p-4 rounded-xl border border-border/50 shadow-sm">
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Total Entries</p>
            <p className="text-2xl font-display font-bold text-foreground">{student.entries?.length || 0}</p>
          </div>
          <div className="bg-card p-4 rounded-xl border border-border/50 shadow-sm">
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">This Week</p>
            <p className="text-2xl font-display font-bold text-foreground">{formatDuration(weeklyStudyTime)}</p>
          </div>
          <div className="bg-card p-4 rounded-xl border border-border/50 shadow-sm">
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Total Time</p>
            <p className="text-2xl font-display font-bold text-foreground">{formatDuration(totalStudyTime)}</p>
          </div>
        </div>

        {/* Timeline */}
        <div className="relative">
          <div className="flex items-center gap-4 mb-8">
            <h2 className="text-xl font-bold text-foreground">Activity Timeline</h2>
            <div className="h-px bg-border flex-1" />
          </div>
          
          <JournalTimeline entries={student.entries || []} studentId={student.id} />
        </div>
      </main>
    </div>
  );
}
