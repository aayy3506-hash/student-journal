import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useState } from "react";
import { useRoute } from "wouter";
import { Loader2, BookOpen, Send, User, CheckCircle, AlertCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import type { Batch } from "@shared/schema";

type Step = "select-class" | "enter-name" | "select-student" | "write-entry";

interface BatchWithStudents {
  id: number;
  name: string;
  subject: string;
  site: string;
  students: { id: number; name: string; grade: string | null; batchId: number }[];
}

export default function StudentPortal() {
  const [, params] = useRoute("/portal/:teacherId");
  const teacherId = params ? parseInt(params.teacherId) : 0;
  
  const { data: batches, isLoading: batchesLoading, error: batchesError } = useQuery<Batch[]>({
    queryKey: ["/api/public/teacher", teacherId, "batches"],
    queryFn: async () => {
      const res = await fetch(`/api/public/teacher/${teacherId}/batches`);
      if (!res.ok) throw new Error("Failed to load classes");
      return res.json();
    },
    enabled: !!teacherId,
  });
  
  
  const createEntry = useMutation({
    mutationFn: async (data: { studentId: number; subject: string; content: string; studyDuration: number }) => {
      const res = await apiRequest("POST", `/api/public/teacher/${teacherId}/entries`, data);
      return res.json();
    },
  });
  
  const { toast } = useToast();
  
  const [step, setStep] = useState<Step>("select-class");
  const [selectedBatchId, setSelectedBatchId] = useState<number | null>(null);
  const [batchDetails, setBatchDetails] = useState<BatchWithStudents | null>(null);
  const [studentName, setStudentName] = useState("");
  const [matchedStudent, setMatchedStudent] = useState<{ id: number; name: string } | null>(null);
  const [matchedStudents, setMatchedStudents] = useState<{ id: number; name: string }[]>([]);
  const [nameError, setNameError] = useState("");
  const [loadingBatch, setLoadingBatch] = useState(false);
  const [content, setContent] = useState("");
  const [studyDuration, setStudyDuration] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [classCode, setClassCode] = useState("");
  const [classCodeError, setClassCodeError] = useState("");

  const handleSelectClass = async () => {
    if (!selectedBatchId) return;
    
    // Find the selected batch to check if it has a class code
    const selectedBatch = batches?.find(b => b.id === selectedBatchId);
    
    // If batch has a class code, verify it
    if (selectedBatch?.classCode) {
      if (!classCode.trim()) {
        setClassCodeError("Please enter the class code");
        return;
      }
      if (classCode.trim().toLowerCase() !== selectedBatch.classCode.toLowerCase()) {
        setClassCodeError("Incorrect class code. Please check with your teacher.");
        return;
      }
    }
    
    setClassCodeError("");
    setLoadingBatch(true);
    try {
      const res = await fetch(`/api/public/teacher/${teacherId}/batches/${selectedBatchId}`);
      if (!res.ok) throw new Error("Failed to fetch batch");
      const data = await res.json();
      setBatchDetails(data);
      setStep("enter-name");
    } catch {
      toast({ title: "Failed to load class details", variant: "destructive" });
    } finally {
      setLoadingBatch(false);
    }
  };

  const handleVerifyName = () => {
    if (!batchDetails || !studentName.trim()) {
      setNameError("Please enter your name");
      return;
    }

    const inputName = studentName.trim().toLowerCase();
    
    // Find all students whose name contains the input or input contains part of their name
    const matches = batchDetails.students.filter(s => {
      const fullName = s.name.toLowerCase();
      const firstName = fullName.split(' ')[0];
      
      // Match if:
      // 1. Full name matches exactly
      // 2. First name matches exactly
      // 3. Full name starts with the input
      // 4. Input starts with the first name
      return fullName === inputName || 
             firstName === inputName ||
             fullName.startsWith(inputName) ||
             inputName.startsWith(firstName);
    });

    if (matches.length === 1) {
      // Single match - proceed directly
      setMatchedStudent({ id: matches[0].id, name: matches[0].name });
      setMatchedStudents([]);
      setNameError("");
      setStep("write-entry");
    } else if (matches.length > 1) {
      // Multiple matches - let them choose
      setMatchedStudents(matches.map(s => ({ id: s.id, name: s.name })));
      setMatchedStudent(null);
      setNameError("");
      setStep("select-student");
    } else {
      setNameError("No student found with that name. Please check your spelling and try again.");
      setMatchedStudent(null);
      setMatchedStudents([]);
    }
  };

  const handleSelectStudent = (student: { id: number; name: string }) => {
    setMatchedStudent(student);
    setMatchedStudents([]);
    setStep("write-entry");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matchedStudent || !batchDetails || !content || !studyDuration) {
      toast({ title: "Please fill in all fields", variant: "destructive" });
      return;
    }

    createEntry.mutate({
      studentId: matchedStudent.id,
      subject: batchDetails.subject,
      content,
      studyDuration,
    }, {
      onSuccess: () => {
        setSubmitted(true);
        toast({ title: "Entry submitted successfully!" });
        setTimeout(() => {
          setSubmitted(false);
          setContent("");
          setStudyDuration(null);
        }, 3000);
      },
      onError: () => {
        toast({ title: "Failed to submit entry", variant: "destructive" });
      },
    });
  };

  const handleBack = () => {
    if (step === "enter-name") {
      setStep("select-class");
      setBatchDetails(null);
      setStudentName("");
      setNameError("");
    } else if (step === "select-student") {
      setStep("enter-name");
      setMatchedStudents([]);
      setStudentName("");
    } else if (step === "write-entry") {
      setStep("enter-name");
      setMatchedStudent(null);
      setStudentName("");
    }
  };

  const resetAll = () => {
    setStep("select-class");
    setSelectedBatchId(null);
    setBatchDetails(null);
    setStudentName("");
    setMatchedStudent(null);
    setMatchedStudents([]);
    setNameError("");
    setContent("");
    setStudyDuration(null);
    setClassCode("");
    setClassCodeError("");
  };

  if (batchesLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="h-64 bg-gradient-to-br from-accent/10 via-primary/10 to-accent/5 absolute top-0 left-0 right-0 -z-10" />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <header className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-4">
            <BookOpen className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-2">
            Student Journal
          </h1>
          <p className="text-muted-foreground">
            Record what you worked on today
          </p>
        </header>

        {step === "select-class" && (
          <Card className="shadow-xl border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                Step 1: Select Your Class
              </CardTitle>
              <CardDescription>
                Choose the class you are writing for today.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="batch">Class / Batch</Label>
                <Select 
                  onValueChange={(value) => {
                    setSelectedBatchId(parseInt(value));
                    setClassCode("");
                    setClassCodeError("");
                  }}
                  value={selectedBatchId?.toString() || ""}
                >
                  <SelectTrigger data-testid="select-batch" className="rounded-xl">
                    <SelectValue placeholder="Select your class" />
                  </SelectTrigger>
                  <SelectContent>
                    {batches?.map((batch) => (
                      <SelectItem key={batch.id} value={batch.id.toString()}>
                        {batch.name} - {batch.subject} ({batch.site})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedBatchId && batches?.find(b => b.id === selectedBatchId)?.classCode && (
                <div className="space-y-2">
                  <Label htmlFor="class-code">Class Code <span className="text-destructive">*</span></Label>
                  <Input
                    id="class-code"
                    data-testid="input-class-code"
                    placeholder="Enter the class code from your teacher"
                    value={classCode}
                    onChange={(e) => {
                      setClassCode(e.target.value);
                      setClassCodeError("");
                    }}
                    className={`rounded-xl ${classCodeError ? "border-destructive" : ""}`}
                  />
                  {classCodeError && (
                    <div className="flex items-start gap-2 text-destructive text-sm mt-2 p-3 bg-destructive/10 rounded-xl">
                      <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                      <span>{classCodeError}</span>
                    </div>
                  )}
                </div>
              )}

              <Button 
                onClick={handleSelectClass}
                data-testid="button-continue-to-name"
                disabled={!selectedBatchId || loadingBatch}
                className="w-full rounded-xl"
              >
                {loadingBatch ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Loading...
                  </>
                ) : (
                  "Continue"
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        {step === "enter-name" && batchDetails && (
          <Card className="shadow-xl border-border/50">
            <CardHeader>
              <div className="flex items-center gap-2 mb-2">
                <Button variant="ghost" size="icon" onClick={handleBack} className="h-8 w-8">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm text-muted-foreground">
                  {batchDetails.name} - {batchDetails.subject}
                </span>
              </div>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Step 2: Enter Your Name
              </CardTitle>
              <CardDescription>
                Type your name (first name or full name). We'll find you in the list.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="student-name">Your Name</Label>
                <Input
                  id="student-name"
                  data-testid="input-student-name"
                  placeholder="e.g. Alice or Alice Tan"
                  value={studentName}
                  onChange={(e) => {
                    setStudentName(e.target.value);
                    setNameError("");
                  }}
                  onKeyDown={(e) => e.key === "Enter" && handleVerifyName()}
                  className={`rounded-xl ${nameError ? "border-destructive" : ""}`}
                />
                {nameError && (
                  <div className="flex items-start gap-2 text-destructive text-sm mt-2 p-3 bg-destructive/10 rounded-xl">
                    <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                    <span data-testid="text-name-error">{nameError}</span>
                  </div>
                )}
              </div>

              <Button 
                onClick={handleVerifyName}
                data-testid="button-verify-name"
                disabled={!studentName.trim()}
                className="w-full rounded-xl"
              >
                Verify & Continue
              </Button>
            </CardContent>
          </Card>
        )}

        {step === "select-student" && matchedStudents.length > 0 && batchDetails && (
          <Card className="shadow-xl border-border/50">
            <CardHeader>
              <div className="flex items-center gap-2 mb-2">
                <Button variant="ghost" size="icon" onClick={handleBack} className="h-8 w-8">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm text-muted-foreground">
                  {batchDetails.name} - {batchDetails.subject}
                </span>
              </div>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Multiple Students Found
              </CardTitle>
              <CardDescription>
                We found {matchedStudents.length} students matching "{studentName}". Please select which one is you.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {matchedStudents.map((student) => (
                <Button
                  key={student.id}
                  variant="outline"
                  onClick={() => handleSelectStudent(student)}
                  className="w-full justify-start text-left h-auto py-4 px-4 rounded-xl"
                  data-testid={`button-select-student-${student.id}`}
                >
                  <User className="h-5 w-5 mr-3 text-muted-foreground" />
                  <span className="font-medium">{student.name}</span>
                </Button>
              ))}
            </CardContent>
          </Card>
        )}

        {step === "write-entry" && matchedStudent && batchDetails && (
          <Card className="shadow-xl border-border/50">
            <CardHeader>
              <div className="flex items-center gap-2 mb-2">
                <Button variant="ghost" size="icon" onClick={handleBack} className="h-8 w-8">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm text-muted-foreground">
                  {batchDetails.name} - {matchedStudent.name}
                </span>
              </div>
              <CardTitle className="flex items-center gap-2">
                <Send className="h-5 w-5 text-primary" />
                Step 3: Write Your Entry
              </CardTitle>
              <CardDescription>
                Describe what you learned or worked on today.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="p-3 bg-primary/10 rounded-xl flex items-center gap-3">
                  <div className="bg-primary/20 p-2 rounded-lg">
                    <User className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{matchedStudent.name}</p>
                    <p className="text-xs text-muted-foreground">{batchDetails.name}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Subject</Label>
                  <div className="p-3 bg-muted rounded-xl text-sm font-medium" data-testid="text-entry-subject">
                    {batchDetails.subject}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="content">What did you work on? <span className="text-destructive">*</span></Label>
                  <Textarea
                    id="content"
                    data-testid="input-entry-content"
                    placeholder="Describe what you learned, practiced, or accomplished today..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="min-h-[120px] rounded-xl resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="study-duration">How long did you study? <span className="text-destructive">*</span></Label>
                  <Select 
                    onValueChange={(value) => setStudyDuration(parseInt(value))}
                    value={studyDuration?.toString() || ""}
                  >
                    <SelectTrigger data-testid="select-study-duration" className="rounded-xl">
                      <SelectValue placeholder="Select duration" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">15 minutes</SelectItem>
                      <SelectItem value="30">30 minutes</SelectItem>
                      <SelectItem value="45">45 minutes</SelectItem>
                      <SelectItem value="60">1 hour</SelectItem>
                      <SelectItem value="75">1 hour 15 minutes</SelectItem>
                      <SelectItem value="90">1 hour 30 minutes</SelectItem>
                      <SelectItem value="105">1 hour 45 minutes</SelectItem>
                      <SelectItem value="120">2 hours</SelectItem>
                      <SelectItem value="135">2 hours 15 minutes</SelectItem>
                      <SelectItem value="150">2 hours 30 minutes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button 
                  type="submit" 
                  data-testid="button-submit-entry"
                  disabled={createEntry.isPending || !subject || !content}
                  className="w-full rounded-xl gap-2"
                >
                  {createEntry.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : submitted ? (
                    <>
                      <CheckCircle className="h-4 w-4" />
                      Submitted!
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Submit Entry
                    </>
                  )}
                </Button>

                {submitted && (
                  <Button 
                    type="button"
                    variant="outline"
                    onClick={resetAll}
                    className="w-full rounded-xl"
                  >
                    Write Another Entry
                  </Button>
                )}
              </form>
            </CardContent>
          </Card>
        )}

        <div className="mt-8 text-center">
          <Link href="/" className="text-sm text-muted-foreground hover:text-primary transition-colors">
            Teacher Dashboard
          </Link>
        </div>
      </main>
    </div>
  );
}
