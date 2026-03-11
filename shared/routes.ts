import { z } from 'zod';
import { 
  insertBatchSchema, insertStudentSchema, insertEntrySchema, 
  insertSiteSchema, insertSubjectSchema, insertLevelSchema,
  loginSchema, registerSchema,
  batches, students, journalEntries, sites, subjects, levels, teachers 
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    register: {
      method: 'POST' as const,
      path: '/api/auth/register',
      input: registerSchema,
      responses: {
        201: z.custom<typeof teachers.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    login: {
      method: 'POST' as const,
      path: '/api/auth/login',
      input: loginSchema,
      responses: {
        200: z.custom<typeof teachers.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout',
      responses: {
        200: z.object({ message: z.string() }),
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/auth/me',
      responses: {
        200: z.custom<typeof teachers.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
  },
  sites: {
    list: {
      method: 'GET' as const,
      path: '/api/sites',
      responses: {
        200: z.array(z.custom<typeof sites.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/sites',
      input: insertSiteSchema.omit({ teacherId: true }),
      responses: {
        201: z.custom<typeof sites.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/sites/:id',
      responses: {
        204: z.void(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
  },
  subjects: {
    list: {
      method: 'GET' as const,
      path: '/api/subjects',
      responses: {
        200: z.array(z.custom<typeof subjects.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/subjects',
      input: insertSubjectSchema.omit({ teacherId: true }),
      responses: {
        201: z.custom<typeof subjects.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/subjects/:id',
      responses: {
        204: z.void(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
  },
  levels: {
    list: {
      method: 'GET' as const,
      path: '/api/levels',
      responses: {
        200: z.array(z.custom<typeof levels.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/levels',
      input: insertLevelSchema.omit({ teacherId: true }),
      responses: {
        201: z.custom<typeof levels.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/levels/:id',
      responses: {
        204: z.void(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
  },
  batches: {
    list: {
      method: 'GET' as const,
      path: '/api/batches',
      responses: {
        200: z.array(z.custom<typeof batches.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/batches',
      input: insertBatchSchema.omit({ teacherId: true }),
      responses: {
        201: z.custom<typeof batches.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/batches/:id',
      responses: {
        200: z.custom<typeof batches.$inferSelect & { students: (typeof students.$inferSelect)[] }>(),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/batches/:id',
      input: insertBatchSchema.omit({ teacherId: true }).partial(),
      responses: {
        200: z.custom<typeof batches.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/batches/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  students: {
    list: {
      method: 'GET' as const,
      path: '/api/students',
      responses: {
        200: z.array(z.custom<typeof students.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/students',
      input: insertStudentSchema,
      responses: {
        201: z.custom<typeof students.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    bulkCreate: {
      method: 'POST' as const,
      path: '/api/students/bulk',
      input: z.object({
        batchId: z.number(),
        names: z.array(z.string().min(1)),
        grade: z.string().optional(),
      }),
      responses: {
        201: z.array(z.custom<typeof students.$inferSelect>()),
        400: errorSchemas.validation,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/students/:id',
      responses: {
        200: z.custom<typeof students.$inferSelect & { entries: (typeof journalEntries.$inferSelect)[] }>(),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/students/:id',
      input: insertStudentSchema.partial(),
      responses: {
        200: z.custom<typeof students.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/students/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  entries: {
    list: {
      method: 'GET' as const,
      path: '/api/entries',
      responses: {
        200: z.array(z.custom<typeof journalEntries.$inferSelect & { student: typeof students.$inferSelect & { batch: typeof batches.$inferSelect } }>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/entries',
      input: insertEntrySchema,
      responses: {
        201: z.custom<typeof journalEntries.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/entries/:id',
      input: insertEntrySchema.partial(),
      responses: {
        200: z.custom<typeof journalEntries.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/entries/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  // Public API for student portal (no auth required)
  public: {
    batches: {
      method: 'GET' as const,
      path: '/api/public/teacher/:teacherId/batches',
      responses: {
        200: z.array(z.custom<typeof batches.$inferSelect>()),
      },
    },
    batchDetails: {
      method: 'GET' as const,
      path: '/api/public/teacher/:teacherId/batches/:id',
      responses: {
        200: z.custom<typeof batches.$inferSelect & { students: (typeof students.$inferSelect)[] }>(),
        404: errorSchemas.notFound,
      },
    },
    createEntry: {
      method: 'POST' as const,
      path: '/api/public/teacher/:teacherId/entries',
      input: insertEntrySchema.omit({ date: true }),
      responses: {
        201: z.custom<typeof journalEntries.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
