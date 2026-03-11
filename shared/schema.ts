import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Teachers table for authentication
export const teachers = pgTable("teachers", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
});

// Sites - locations where classes are held
export const sites = pgTable("sites", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  teacherId: integer("teacher_id").notNull().references(() => teachers.id, { onDelete: "cascade" }),
});

// Subjects - configurable per teacher
export const subjects = pgTable("subjects", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  teacherId: integer("teacher_id").notNull().references(() => teachers.id, { onDelete: "cascade" }),
});

// Levels - configurable per teacher (Sec 1, Sec 2, etc.)
export const levels = pgTable("levels", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  teacherId: integer("teacher_id").notNull().references(() => teachers.id, { onDelete: "cascade" }),
});

export const batches = pgTable("batches", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  subject: text("subject").notNull(),
  site: text("site").notNull(),
  level: text("level"),
  classCode: text("class_code"),
  teacherId: integer("teacher_id").notNull().references(() => teachers.id, { onDelete: "cascade" }),
});

export const students = pgTable("students", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  grade: text("grade"),
  batchId: integer("batch_id").notNull().references(() => batches.id, { onDelete: "cascade" }),
});

export const journalEntries = pgTable("journal_entries", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull().references(() => students.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  subject: text("subject").notNull(),
  studyDuration: integer("study_duration").notNull(),
  date: timestamp("date").defaultNow().notNull(),
});

// Relations
export const teachersRelations = relations(teachers, ({ many }) => ({
  batches: many(batches),
  sites: many(sites),
  subjects: many(subjects),
  levels: many(levels),
}));

export const batchesRelations = relations(batches, ({ one, many }) => ({
  teacher: one(teachers, {
    fields: [batches.teacherId],
    references: [teachers.id],
  }),
  students: many(students),
}));

export const studentsRelations = relations(students, ({ one, many }) => ({
  batch: one(batches, {
    fields: [students.batchId],
    references: [batches.id],
  }),
  entries: many(journalEntries),
}));

export const entriesRelations = relations(journalEntries, ({ one }) => ({
  student: one(students, {
    fields: [journalEntries.studentId],
    references: [students.id],
  }),
}));

export const sitesRelations = relations(sites, ({ one }) => ({
  teacher: one(teachers, {
    fields: [sites.teacherId],
    references: [teachers.id],
  }),
}));

export const subjectsRelations = relations(subjects, ({ one }) => ({
  teacher: one(teachers, {
    fields: [subjects.teacherId],
    references: [teachers.id],
  }),
}));

export const levelsRelations = relations(levels, ({ one }) => ({
  teacher: one(teachers, {
    fields: [levels.teacherId],
    references: [teachers.id],
  }),
}));

// Schemas
export const insertTeacherSchema = createInsertSchema(teachers).omit({ id: true });
export const insertSiteSchema = createInsertSchema(sites).omit({ id: true });
export const insertSubjectSchema = createInsertSchema(subjects).omit({ id: true });
export const insertLevelSchema = createInsertSchema(levels).omit({ id: true });
export const insertBatchSchema = createInsertSchema(batches).omit({ id: true });
export const insertStudentSchema = createInsertSchema(students).omit({ id: true });
export const insertEntrySchema = createInsertSchema(journalEntries).omit({ id: true });

// Auth schemas
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
});

// Types
export type Teacher = typeof teachers.$inferSelect;
export type InsertTeacher = z.infer<typeof insertTeacherSchema>;
export type Site = typeof sites.$inferSelect;
export type InsertSite = z.infer<typeof insertSiteSchema>;
export type Subject = typeof subjects.$inferSelect;
export type InsertSubject = z.infer<typeof insertSubjectSchema>;
export type Level = typeof levels.$inferSelect;
export type InsertLevel = z.infer<typeof insertLevelSchema>;
export type Batch = typeof batches.$inferSelect;
export type InsertBatch = z.infer<typeof insertBatchSchema>;
export type Student = typeof students.$inferSelect;
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type JournalEntry = typeof journalEntries.$inferSelect;
export type InsertJournalEntry = z.infer<typeof insertEntrySchema>;

// API Types
export type CreateBatchRequest = InsertBatch;
export type UpdateBatchRequest = Partial<InsertBatch>;
export type CreateStudentRequest = InsertStudent;
export type CreateEntryRequest = InsertJournalEntry;
export type UpdateEntryRequest = Partial<InsertJournalEntry>;
