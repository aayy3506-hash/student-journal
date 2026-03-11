import { format, isSameDay } from "date-fns";
import { motion } from "framer-motion";
import { type JournalEntry } from "@shared/schema";
import { BookOpen, Calendar, Trash2 } from "lucide-react";
import { Button } from "./ui/button";
import { useDeleteEntry } from "@/hooks/use-journal";
import { useToast } from "@/hooks/use-toast";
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

interface JournalTimelineProps {
  entries: JournalEntry[];
  studentId: number;
}

export function JournalTimeline({ entries, studentId }: JournalTimelineProps) {
  const sortedEntries = [...entries].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center opacity-60">
        <div className="bg-muted p-4 rounded-full mb-4">
          <BookOpen className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-medium">No entries yet</h3>
        <p className="text-sm text-muted-foreground max-w-xs mt-1">
          Start tracking this student's progress by adding a journal entry.
        </p>
      </div>
    );
  }

  // Group entries by day
  const groupedEntries: { date: Date; items: JournalEntry[] }[] = [];
  
  sortedEntries.forEach((entry) => {
    const date = new Date(entry.date);
    const lastGroup = groupedEntries[groupedEntries.length - 1];
    
    if (lastGroup && isSameDay(lastGroup.date, date)) {
      lastGroup.items.push(entry);
    } else {
      groupedEntries.push({ date, items: [entry] });
    }
  });

  return (
    <div className="space-y-8 relative pl-4 md:pl-0">
      <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-px bg-border -translate-x-1/2 hidden md:block" />
      
      {groupedEntries.map((group, groupIndex) => (
        <div key={group.date.toISOString()} className="relative">
          {/* Date Header Sticky Pill */}
          <div className="flex justify-start md:justify-center mb-6 sticky top-4 z-10">
            <span className="bg-background border border-border px-4 py-1.5 rounded-full text-xs font-medium text-muted-foreground shadow-sm flex items-center gap-2">
              <Calendar className="h-3 w-3" />
              {format(group.date, "EEEE, MMMM do, yyyy")}
            </span>
          </div>

          <div className="space-y-6">
            {group.items.map((entry, index) => (
              <TimelineCard 
                key={entry.id} 
                entry={entry} 
                studentId={studentId}
                index={index} 
                isLeft={index % 2 === 0}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function TimelineCard({ 
  entry, 
  studentId,
  index, 
  isLeft 
}: { 
  entry: JournalEntry; 
  studentId: number;
  index: number; 
  isLeft: boolean;
}) {
  const deleteEntry = useDeleteEntry();
  const { toast } = useToast();

  const handleDelete = () => {
    deleteEntry.mutate({ id: entry.id, studentId }, {
      onSuccess: () => toast({ title: "Entry deleted" }),
      onError: () => toast({ title: "Failed to delete", variant: "destructive" })
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className={`md:flex items-start gap-8 ${isLeft ? 'md:flex-row-reverse' : ''}`}
    >
      {/* Spacer for desktop alignment */}
      <div className="hidden md:block flex-1" />
      
      {/* Center dot */}
      <div className="absolute left-0 md:left-1/2 w-4 h-4 bg-primary rounded-full border-4 border-background -translate-x-1/2 mt-6 hidden md:block" />
      
      {/* Content Card */}
      <div className="flex-1 min-w-0">
        <div className="group bg-card hover:bg-paper rounded-2xl p-5 border border-border/50 hover:border-border shadow-sm hover:shadow-md transition-all duration-300 relative">
          <div className="flex justify-between items-start mb-2">
            <span className={`
              text-xs font-bold uppercase tracking-wider px-2 py-1 rounded-md
              ${getColorForSubject(entry.subject)}
            `}>
              {entry.subject}
            </span>
            <span className="text-xs text-muted-foreground font-mono">
              {format(new Date(entry.date), "h:mm a")}
            </span>
          </div>
          
          <p className="text-foreground/90 leading-relaxed whitespace-pre-wrap">
            {entry.content}
          </p>
          
          <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
             <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete this entry?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This journal entry will be permanently removed.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function getColorForSubject(subject: string) {
  switch (subject) {
    case 'Math': return 'bg-blue-100 text-blue-700';
    case 'Science': return 'bg-green-100 text-green-700';
    case 'Reading': return 'bg-amber-100 text-amber-700';
    case 'Writing': return 'bg-orange-100 text-orange-700';
    case 'History': return 'bg-stone-100 text-stone-700';
    case 'Art': return 'bg-purple-100 text-purple-700';
    case 'Behavior': return 'bg-pink-100 text-pink-700';
    default: return 'bg-gray-100 text-gray-700';
  }
}
