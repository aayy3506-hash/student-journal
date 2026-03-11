import type { Express, Request, Response, NextFunction } from "express";
import type { Server } from "http";
import { storage, type EntryFilters } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import bcrypt from "bcrypt";

// Extend express-session
declare module 'express-session' {
  interface SessionData {
    teacherId?: number;
  }
}

// Auth middleware
function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session?.teacherId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Auth routes
  app.post(api.auth.register.path, async (req, res) => {
    try {
      const input = api.auth.register.input.parse(req.body);
      
      const existing = await storage.getTeacherByEmail(input.email);
      if (existing) {
        return res.status(400).json({ message: "Email already registered" });
      }
      
      const hashedPassword = await bcrypt.hash(input.password, 10);
      const teacher = await storage.createTeacher({
        email: input.email,
        password: hashedPassword,
        name: input.name,
      });
      
      // Create default subjects
      await storage.createSubject({ name: "Chemistry", teacherId: teacher.id });
      await storage.createSubject({ name: "Physics", teacherId: teacher.id });
      await storage.createSubject({ name: "Science", teacherId: teacher.id });
      
      // Create default levels
      await storage.createLevel({ name: "Sec 1", teacherId: teacher.id });
      await storage.createLevel({ name: "Sec 2", teacherId: teacher.id });
      await storage.createLevel({ name: "Sec 3", teacherId: teacher.id });
      await storage.createLevel({ name: "Sec 4", teacherId: teacher.id });
      
      // Create default sites
      await storage.createSite({ name: "Marine Parade", teacherId: teacher.id });
      await storage.createSite({ name: "Bishan", teacherId: teacher.id });
      
      req.session.teacherId = teacher.id;
      
      req.session.save((err) => {
        if (err) {
          console.error("Session save error:", err);
          return res.status(500).json({ message: "Session error" });
        }
        res.status(201).json({ id: teacher.id, email: teacher.email, name: teacher.name, password: "" });
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.post(api.auth.login.path, async (req, res) => {
    try {
      const input = api.auth.login.input.parse(req.body);
      
      const teacher = await storage.getTeacherByEmail(input.email);
      if (!teacher) {
        return res.status(401).json({ message: "Invalid email or password" });
      }
      
      const valid = await bcrypt.compare(input.password, teacher.password);
      if (!valid) {
        return res.status(401).json({ message: "Invalid email or password" });
      }
      
      req.session.teacherId = teacher.id;
      
      req.session.save((err) => {
        if (err) {
          console.error("Session save error:", err);
          return res.status(500).json({ message: "Session error" });
        }
        res.json({ id: teacher.id, email: teacher.email, name: teacher.name, password: "" });
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(401).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Failed to logout" });
      }
      res.json({ message: "Logged out" });
    });
  });

  app.get(api.auth.me.path, async (req, res) => {
    if (!req.session?.teacherId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    const teacher = await storage.getTeacher(req.session.teacherId);
    if (!teacher) {
      return res.status(401).json({ message: "Teacher not found" });
    }
    
    res.json({ id: teacher.id, email: teacher.email, name: teacher.name, password: "" });
  });

  // Sites (protected)
  app.get(api.sites.list.path, requireAuth, async (req, res) => {
    const sitesList = await storage.getSites(req.session.teacherId!);
    res.json(sitesList);
  });

  app.post(api.sites.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.sites.create.input.parse(req.body);
      const site = await storage.createSite({ ...input, teacherId: req.session.teacherId! });
      res.status(201).json(site);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      if ((err as any)?.code === '23505') {
        return res.status(400).json({ message: "A site with this name already exists" });
      }
      throw err;
    }
  });

  app.delete(api.sites.delete.path, requireAuth, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
    
    const inUse = await storage.isSiteInUse(id, req.session.teacherId!);
    if (inUse) {
      return res.status(400).json({ message: "Cannot delete site that has batches assigned to it" });
    }
    
    await storage.deleteSite(id);
    res.status(204).end();
  });

  // Subjects (protected)
  app.get(api.subjects.list.path, requireAuth, async (req, res) => {
    const subjectsList = await storage.getSubjects(req.session.teacherId!);
    res.json(subjectsList);
  });

  app.post(api.subjects.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.subjects.create.input.parse(req.body);
      const subject = await storage.createSubject({ ...input, teacherId: req.session.teacherId! });
      res.status(201).json(subject);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete(api.subjects.delete.path, requireAuth, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
    
    const inUse = await storage.isSubjectInUse(id, req.session.teacherId!);
    if (inUse) {
      return res.status(400).json({ message: "Cannot delete subject that has batches assigned to it" });
    }
    
    await storage.deleteSubject(id);
    res.status(204).end();
  });

  // Levels (protected)
  app.get(api.levels.list.path, requireAuth, async (req, res) => {
    const levelsList = await storage.getLevels(req.session.teacherId!);
    res.json(levelsList);
  });

  app.post(api.levels.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.levels.create.input.parse(req.body);
      const level = await storage.createLevel({ ...input, teacherId: req.session.teacherId! });
      res.status(201).json(level);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete(api.levels.delete.path, requireAuth, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
    
    const inUse = await storage.isLevelInUse(id, req.session.teacherId!);
    if (inUse) {
      return res.status(400).json({ message: "Cannot delete level that has batches assigned to it" });
    }
    
    await storage.deleteLevel(id);
    res.status(204).end();
  });

  // Batches (protected)
  app.get(api.batches.list.path, requireAuth, async (req, res) => {
    const batchList = await storage.getBatches(req.session.teacherId!);
    res.json(batchList);
  });

  app.post(api.batches.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.batches.create.input.parse(req.body);
      const batch = await storage.createBatch({ ...input, teacherId: req.session.teacherId! });
      res.status(201).json(batch);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.batches.get.path, requireAuth, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
    
    const batch = await storage.getBatch(id);
    if (!batch || batch.teacherId !== req.session.teacherId) {
      return res.status(404).json({ message: "Batch not found" });
    }
    
    const studentsList = await storage.getStudentsByBatchWithWeeklyStudyTime(id);
    res.json({ ...batch, students: studentsList });
  });

  app.patch(api.batches.update.path, requireAuth, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
    
    const batch = await storage.getBatch(id);
    if (!batch || batch.teacherId !== req.session.teacherId) {
      return res.status(404).json({ message: "Batch not found" });
    }
    
    try {
      const input = api.batches.update.input.parse(req.body);
      const updated = await storage.updateBatch(id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete(api.batches.delete.path, requireAuth, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
    
    const batch = await storage.getBatch(id);
    if (!batch || batch.teacherId !== req.session.teacherId) {
      return res.status(404).json({ message: "Batch not found" });
    }
    
    await storage.deleteBatch(id);
    res.status(204).end();
  });

  // Students (protected)
  app.get(api.students.list.path, requireAuth, async (req, res) => {
    const studentsList = await storage.getStudents(req.session.teacherId!);
    res.json(studentsList);
  });

  app.post(api.students.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.students.create.input.parse(req.body);
      
      const batch = await storage.getBatch(input.batchId);
      if (!batch || batch.teacherId !== req.session.teacherId) {
        return res.status(400).json({ message: "Batch not found" });
      }
      
      const student = await storage.createStudent(input);
      res.status(201).json(student);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.post(api.students.bulkCreate.path, requireAuth, async (req, res) => {
    try {
      const input = api.students.bulkCreate.input.parse(req.body);
      
      const batch = await storage.getBatch(input.batchId);
      if (!batch || batch.teacherId !== req.session.teacherId) {
        return res.status(400).json({ message: "Batch not found" });
      }
      
      const studentsToCreate = input.names.map(name => ({
        name: name.trim(),
        grade: input.grade || null,
        batchId: input.batchId,
      }));
      
      const createdStudents = await storage.createStudentsBulk(studentsToCreate);
      res.status(201).json(createdStudents);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.students.get.path, requireAuth, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
    
    const student = await storage.getStudent(id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    
    const batch = await storage.getBatch(student.batchId);
    if (!batch || batch.teacherId !== req.session.teacherId) {
      return res.status(404).json({ message: "Student not found" });
    }
    
    const entries = await storage.getEntriesByStudent(id);
    res.json({ ...student, entries });
  });

  app.patch(api.students.update.path, requireAuth, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
    
    const existingStudent = await storage.getStudent(id);
    if (!existingStudent) {
      return res.status(404).json({ message: "Student not found" });
    }
    
    const batch = await storage.getBatch(existingStudent.batchId);
    if (!batch || batch.teacherId !== req.session.teacherId) {
      return res.status(404).json({ message: "Student not found" });
    }
    
    try {
      const input = api.students.update.input.parse(req.body);
      
      if (input.batchId) {
        const newBatch = await storage.getBatch(input.batchId);
        if (!newBatch || newBatch.teacherId !== req.session.teacherId) {
          return res.status(400).json({ message: "Batch not found" });
        }
      }
      
      const student = await storage.updateStudent(id, input);
      res.json(student);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete(api.students.delete.path, requireAuth, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
    
    const student = await storage.getStudent(id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    
    const batch = await storage.getBatch(student.batchId);
    if (!batch || batch.teacherId !== req.session.teacherId) {
      return res.status(404).json({ message: "Student not found" });
    }
    
    await storage.deleteStudent(id);
    res.status(204).end();
  });

  // Entries (protected - for teacher viewing)
  app.get(api.entries.list.path, requireAuth, async (req, res) => {
    const filters: EntryFilters = {};
    
    // Date filtering
    const dateParam = req.query.date as string;
    if (dateParam === 'today') {
      filters.date = new Date();
    } else if (dateParam === 'yesterday') {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      filters.date = yesterday;
    } else if (dateParam) {
      filters.date = new Date(dateParam);
    }
    
    // Subject filtering
    if (req.query.subject) {
      filters.subject = req.query.subject as string;
    }
    
    // Level filtering
    if (req.query.level) {
      filters.level = req.query.level as string;
    }
    
    const entries = await storage.getEntries(req.session.teacherId!, filters);
    res.json(entries);
  });

  app.post(api.entries.create.path, async (req, res) => {
    try {
      const input = api.entries.create.input.parse(req.body);
      
      const student = await storage.getStudent(input.studentId);
      if (!student) {
        return res.status(400).json({ message: "Student not found" });
      }
      
      const entry = await storage.createEntry(input);
      res.status(201).json(entry);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.patch(api.entries.update.path, requireAuth, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
    
    try {
      const input = api.entries.update.input.parse(req.body);
      const entry = await storage.updateEntry(id, input);
      res.json(entry);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete(api.entries.delete.path, requireAuth, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
    
    await storage.deleteEntry(id);
    res.status(204).end();
  });

  // Public routes for student portal
  app.get(api.public.batches.path, async (req, res) => {
    const teacherId = parseInt(req.params.teacherId);
    if (isNaN(teacherId)) return res.status(400).json({ message: "Invalid teacher ID" });
    
    const batchList = await storage.getBatchesByTeacher(teacherId);
    res.json(batchList);
  });

  app.get(api.public.batchDetails.path, async (req, res) => {
    const teacherId = parseInt(req.params.teacherId);
    const id = parseInt(req.params.id);
    if (isNaN(teacherId) || isNaN(id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    
    const batch = await storage.getBatch(id);
    if (!batch || batch.teacherId !== teacherId) {
      return res.status(404).json({ message: "Batch not found" });
    }
    
    const studentsList = await storage.getStudentsByBatch(id);
    res.json({ ...batch, students: studentsList });
  });

  app.post(api.public.createEntry.path, async (req, res) => {
    try {
      const teacherId = parseInt(req.params.teacherId);
      if (isNaN(teacherId)) {
        return res.status(400).json({ message: "Invalid teacher ID" });
      }
      
      const input = api.public.createEntry.input.parse(req.body);
      
      const student = await storage.getStudent(input.studentId);
      if (!student) {
        return res.status(400).json({ message: "Student not found" });
      }
      
      // Verify student belongs to a batch owned by this teacher
      const batch = await storage.getBatch(student.batchId);
      if (!batch || batch.teacherId !== teacherId) {
        return res.status(400).json({ message: "Student not found" });
      }
      
      // Add date since the public API omits it
      const entryData = { ...input, date: new Date() };
      const entry = await storage.createEntry(entryData);
      res.status(201).json(entry);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // Subject management routes
  app.get("/api/subjects", requireAuth, async (req, res) => {
    try {
      const teacherId = req.session.teacherId!;
      const subjectsList = await storage.getSubjects(teacherId);
      res.json(subjectsList);
    } catch (err) {
      console.error("Error fetching subjects:", err);
      res.status(500).json({ message: "Failed to fetch subjects" });
    }
  });

  app.post("/api/subjects", requireAuth, async (req, res) => {
    try {
      const teacherId = req.session.teacherId!;
      const { name } = req.body;
      
      if (!name || typeof name !== "string" || name.trim().length === 0) {
        return res.status(400).json({ message: "Subject name is required" });
      }
      
      const subject = await storage.createSubject({ name: name.trim(), teacherId });
      res.status(201).json(subject);
    } catch (err) {
      console.error("Error creating subject:", err);
      res.status(500).json({ message: "Failed to create subject" });
    }
  });

  app.delete("/api/subjects/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteSubject(id);
      res.json({ success: true });
    } catch (err) {
      console.error("Error deleting subject:", err);
      res.status(500).json({ message: "Failed to delete subject" });
    }
  });

  // Site management routes
  app.get("/api/sites", requireAuth, async (req, res) => {
    try {
      const teacherId = req.session.teacherId!;
      const sitesList = await storage.getSites(teacherId);
      res.json(sitesList);
    } catch (err) {
      console.error("Error fetching sites:", err);
      res.status(500).json({ message: "Failed to fetch sites" });
    }
  });

  app.post("/api/sites", requireAuth, async (req, res) => {
    try {
      const teacherId = req.session.teacherId!;
      const { name } = req.body;
      
      if (!name || typeof name !== "string" || name.trim().length === 0) {
        return res.status(400).json({ message: "Site name is required" });
      }
      
      const site = await storage.createSite({ name: name.trim(), teacherId });
      res.status(201).json(site);
    } catch (err) {
      console.error("Error creating site:", err);
      res.status(500).json({ message: "Failed to create site" });
    }
  });

  app.delete("/api/sites/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteSite(id);
      res.json({ success: true });
    } catch (err) {
      console.error("Error deleting site:", err);
      res.status(500).json({ message: "Failed to delete site" });
    }
  });

  // Public endpoint for subjects (used by student portal)
  app.get("/api/public/teacher/:teacherId/subjects", async (req, res) => {
    try {
      const teacherId = parseInt(req.params.teacherId);
      const subjectsList = await storage.getSubjects(teacherId);
      res.json(subjectsList);
    } catch (err) {
      console.error("Error fetching public subjects:", err);
      res.status(500).json({ message: "Failed to fetch subjects" });
    }
  });

  return httpServer;
}
