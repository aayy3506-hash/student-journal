import { 
  batches, students, journalEntries, sites, teachers, subjects, levels,
  type Batch, type InsertBatch, type Student, type InsertStudent, 
  type JournalEntry, type InsertJournalEntry, type Site, type InsertSite,
  type Teacher, type InsertTeacher, type Subject, type InsertSubject,
  type Level, type InsertLevel
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lt, sql } from "drizzle-orm";

export interface IStorage {
  // Teachers
  getTeacherByEmail(email: string): Promise<Teacher | undefined>;
  getTeacher(id: number): Promise<Teacher | undefined>;
  createTeacher(teacher: InsertTeacher): Promise<Teacher>;

  // Sites
  getSites(teacherId: number): Promise<Site[]>;
  createSite(site: InsertSite): Promise<Site>;
  deleteSite(id: number): Promise<void>;
  isSiteInUse(id: number, teacherId: number): Promise<boolean>;

  // Subjects
  getSubjects(teacherId: number): Promise<Subject[]>;
  createSubject(subject: InsertSubject): Promise<Subject>;
  deleteSubject(id: number): Promise<void>;
  isSubjectInUse(id: number, teacherId: number): Promise<boolean>;

  // Levels
  getLevels(teacherId: number): Promise<Level[]>;
  createLevel(level: InsertLevel): Promise<Level>;
  deleteLevel(id: number): Promise<void>;
  isLevelInUse(id: number, teacherId: number): Promise<boolean>;

  // Batches
  getBatches(teacherId: number): Promise<Batch[]>;
  getBatch(id: number): Promise<Batch | undefined>;
  createBatch(batch: InsertBatch): Promise<Batch>;
  updateBatch(id: number, batch: Partial<InsertBatch>): Promise<Batch>;
  deleteBatch(id: number): Promise<void>;

  // Students
  getStudents(teacherId: number): Promise<Student[]>;
  getStudentsByBatch(batchId: number): Promise<Student[]>;
  getStudentsByBatchWithWeeklyStudyTime(batchId: number): Promise<(Student & { weeklyStudyTime: number; totalStudyTime: number })[]>;
  getStudent(id: number): Promise<Student | undefined>;
  createStudent(student: InsertStudent): Promise<Student>;
  createStudentsBulk(studentsList: InsertStudent[]): Promise<Student[]>;
  updateStudent(id: number, updates: Partial<InsertStudent>): Promise<Student>;
  deleteStudent(id: number): Promise<void>;

  // Journal Entries
  getEntries(teacherId: number, filters?: EntryFilters): Promise<(JournalEntry & { student: Student & { batch: Batch } })[]>;
  getEntriesByStudent(studentId: number): Promise<JournalEntry[]>;
  createEntry(entry: InsertJournalEntry): Promise<JournalEntry>;
  updateEntry(id: number, entry: Partial<InsertJournalEntry>): Promise<JournalEntry>;
  deleteEntry(id: number): Promise<void>;

  // Public (for student portal)
  getBatchesByTeacher(teacherId: number): Promise<Batch[]>;
}

export interface EntryFilters {
  date?: Date;
  dateStart?: Date;
  dateEnd?: Date;
  subject?: string;
  level?: string;
}

export class DatabaseStorage implements IStorage {
  // Teachers
  async getTeacherByEmail(email: string): Promise<Teacher | undefined> {
    const [teacher] = await db.select().from(teachers).where(eq(teachers.email, email));
    return teacher;
  }

  async getTeacher(id: number): Promise<Teacher | undefined> {
    const [teacher] = await db.select().from(teachers).where(eq(teachers.id, id));
    return teacher;
  }

  async createTeacher(insertTeacher: InsertTeacher): Promise<Teacher> {
    const [teacher] = await db.insert(teachers).values(insertTeacher).returning();
    return teacher;
  }

  // Sites
  async getSites(teacherId: number): Promise<Site[]> {
    return await db.select().from(sites).where(eq(sites.teacherId, teacherId)).orderBy(sites.name);
  }

  async createSite(insertSite: InsertSite): Promise<Site> {
    const [site] = await db.insert(sites).values(insertSite).returning();
    return site;
  }

  async deleteSite(id: number): Promise<void> {
    await db.delete(sites).where(eq(sites.id, id));
  }

  async isSiteInUse(id: number, teacherId: number): Promise<boolean> {
    const [site] = await db.select().from(sites).where(eq(sites.id, id));
    if (!site) return false;
    const batchesUsingSite = await db.select().from(batches)
      .where(and(eq(batches.site, site.name), eq(batches.teacherId, teacherId)));
    return batchesUsingSite.length > 0;
  }

  // Subjects
  async getSubjects(teacherId: number): Promise<Subject[]> {
    return await db.select().from(subjects).where(eq(subjects.teacherId, teacherId)).orderBy(subjects.name);
  }

  async createSubject(insertSubject: InsertSubject): Promise<Subject> {
    const [subject] = await db.insert(subjects).values(insertSubject).returning();
    return subject;
  }

  async deleteSubject(id: number): Promise<void> {
    await db.delete(subjects).where(eq(subjects.id, id));
  }

  async isSubjectInUse(id: number, teacherId: number): Promise<boolean> {
    const [subject] = await db.select().from(subjects).where(eq(subjects.id, id));
    if (!subject) return false;
    const batchesUsingSubject = await db.select().from(batches)
      .where(and(eq(batches.subject, subject.name), eq(batches.teacherId, teacherId)));
    return batchesUsingSubject.length > 0;
  }

  // Levels
  async getLevels(teacherId: number): Promise<Level[]> {
    return await db.select().from(levels).where(eq(levels.teacherId, teacherId)).orderBy(levels.name);
  }

  async createLevel(insertLevel: InsertLevel): Promise<Level> {
    const [level] = await db.insert(levels).values(insertLevel).returning();
    return level;
  }

  async deleteLevel(id: number): Promise<void> {
    await db.delete(levels).where(eq(levels.id, id));
  }

  async isLevelInUse(id: number, teacherId: number): Promise<boolean> {
    const [level] = await db.select().from(levels).where(eq(levels.id, id));
    if (!level) return false;
    const batchesUsingLevel = await db.select().from(batches)
      .where(and(eq(batches.level, level.name), eq(batches.teacherId, teacherId)));
    return batchesUsingLevel.length > 0;
  }

  // Batches
  async getBatches(teacherId: number): Promise<Batch[]> {
    return await db.select().from(batches).where(eq(batches.teacherId, teacherId)).orderBy(batches.name);
  }

  async getBatch(id: number): Promise<Batch | undefined> {
    const [batch] = await db.select().from(batches).where(eq(batches.id, id));
    return batch;
  }

  async createBatch(insertBatch: InsertBatch): Promise<Batch> {
    const [batch] = await db.insert(batches).values(insertBatch).returning();
    return batch;
  }

  async updateBatch(id: number, updates: Partial<InsertBatch>): Promise<Batch> {
    const [batch] = await db.update(batches).set(updates).where(eq(batches.id, id)).returning();
    return batch;
  }

  async deleteBatch(id: number): Promise<void> {
    await db.delete(batches).where(eq(batches.id, id));
  }

  // Students
  async getStudents(teacherId: number): Promise<Student[]> {
    const result = await db
      .select({ student: students })
      .from(students)
      .innerJoin(batches, eq(students.batchId, batches.id))
      .where(eq(batches.teacherId, teacherId))
      .orderBy(students.name);
    return result.map(r => r.student);
  }

  async getStudentsByBatch(batchId: number): Promise<Student[]> {
    return await db.select().from(students).where(eq(students.batchId, batchId)).orderBy(students.name);
  }

  async getStudentsByBatchWithWeeklyStudyTime(batchId: number): Promise<(Student & { weeklyStudyTime: number; totalStudyTime: number })[]> {
    const studentsList = await db.select().from(students).where(eq(students.batchId, batchId)).orderBy(students.name);
    
    const now = new Date();
    const dayOfWeek = now.getDay();
    const daysFromMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const monday = new Date(now);
    monday.setDate(now.getDate() - daysFromMonday);
    monday.setHours(0, 0, 0, 0);
    
    const studentsWithTime = await Promise.all(
      studentsList.map(async (student) => {
        const weeklyEntries = await db
          .select({ studyDuration: journalEntries.studyDuration })
          .from(journalEntries)
          .where(
            and(
              eq(journalEntries.studentId, student.id),
              gte(journalEntries.date, monday)
            )
          );
        
        const allEntries = await db
          .select({ studyDuration: journalEntries.studyDuration })
          .from(journalEntries)
          .where(eq(journalEntries.studentId, student.id));
        
        const weeklyStudyTime = weeklyEntries.reduce((sum, entry) => sum + (entry.studyDuration || 0), 0);
        const totalStudyTime = allEntries.reduce((sum, entry) => sum + (entry.studyDuration || 0), 0);
        return { ...student, weeklyStudyTime, totalStudyTime };
      })
    );
    
    return studentsWithTime;
  }

  async getStudent(id: number): Promise<Student | undefined> {
    const [student] = await db.select().from(students).where(eq(students.id, id));
    return student;
  }

  async createStudent(insertStudent: InsertStudent): Promise<Student> {
    const [student] = await db.insert(students).values(insertStudent).returning();
    return student;
  }

  async createStudentsBulk(studentsList: InsertStudent[]): Promise<Student[]> {
    if (studentsList.length === 0) return [];
    const result = await db.insert(students).values(studentsList).returning();
    return result;
  }

  async updateStudent(id: number, updates: Partial<InsertStudent>): Promise<Student> {
    const [student] = await db.update(students).set(updates).where(eq(students.id, id)).returning();
    return student;
  }

  async deleteStudent(id: number): Promise<void> {
    await db.delete(students).where(eq(students.id, id));
  }

  // Journal Entries
  async getEntries(teacherId: number, filters?: EntryFilters): Promise<(JournalEntry & { student: Student & { batch: Batch } })[]> {
    let query = db
      .select({
        entry: journalEntries,
        student: students,
        batch: batches,
      })
      .from(journalEntries)
      .innerJoin(students, eq(journalEntries.studentId, students.id))
      .innerJoin(batches, eq(students.batchId, batches.id))
      .where(eq(batches.teacherId, teacherId))
      .orderBy(desc(journalEntries.date));

    const results = await query;
    
    let filtered = results;
    
    if (filters) {
      if (filters.date) {
        const startOfDay = new Date(filters.date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(filters.date);
        endOfDay.setHours(23, 59, 59, 999);
        filtered = filtered.filter(r => {
          const entryDate = new Date(r.entry.date);
          return entryDate >= startOfDay && entryDate <= endOfDay;
        });
      }
      
      if (filters.dateStart && filters.dateEnd) {
        filtered = filtered.filter(r => {
          const entryDate = new Date(r.entry.date);
          return entryDate >= filters.dateStart! && entryDate <= filters.dateEnd!;
        });
      }
      
      if (filters.subject) {
        filtered = filtered.filter(r => r.batch.subject === filters.subject);
      }
      
      if (filters.level) {
        filtered = filtered.filter(r => r.batch.level === filters.level);
      }
    }
    
    return filtered.map(r => ({
      ...r.entry,
      student: {
        ...r.student,
        batch: r.batch,
      },
    }));
  }

  async getEntriesByStudent(studentId: number): Promise<JournalEntry[]> {
    return await db.select().from(journalEntries).where(eq(journalEntries.studentId, studentId)).orderBy(desc(journalEntries.date));
  }

  async createEntry(insertEntry: InsertJournalEntry): Promise<JournalEntry> {
    const [entry] = await db.insert(journalEntries).values(insertEntry).returning();
    return entry;
  }

  async updateEntry(id: number, updates: Partial<InsertJournalEntry>): Promise<JournalEntry> {
    const [entry] = await db.update(journalEntries).set(updates).where(eq(journalEntries.id, id)).returning();
    return entry;
  }

  async deleteEntry(id: number): Promise<void> {
    await db.delete(journalEntries).where(eq(journalEntries.id, id));
  }

  // Public methods for student portal
  async getBatchesByTeacher(teacherId: number): Promise<Batch[]> {
    return await db.select().from(batches).where(eq(batches.teacherId, teacherId)).orderBy(batches.name);
  }
}

export const storage = new DatabaseStorage();
