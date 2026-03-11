# Student Journal Tracker

## Overview

A full-stack web application for managing student batches and journal entries with multi-tenant authentication. Teachers can organize students into batches by subject, level, and location, track individual student progress through journal entries, and view a timeline of each student's academic journey. Students can self-submit journal entries through a public teacher-specific portal.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Authentication
- **Session-based authentication**: Express sessions with bcrypt password hashing
- **Multi-tenant isolation**: All data scoped by teacherId
- **Public student portal**: Teacher-specific URLs for student entry submission

### Frontend Architecture
- **Framework**: React with TypeScript, using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management with custom hooks per domain
- **UI Components**: shadcn/ui component library built on Radix UI primitives with Tailwind CSS styling
- **Forms**: React Hook Form with Zod validation via @hookform/resolvers
- **Animations**: Framer Motion for page transitions and entry animations
- **Path Aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: RESTful API with routes defined in `shared/routes.ts` using Zod schemas for type-safe request/response validation
- **Authentication**: Session-based with express-session, bcrypt for password hashing
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Storage Layer**: Abstracted through `IStorage` interface in `server/storage.ts`, implemented by `DatabaseStorage` class

### Data Model
Seven main entities with relationships:
- **Teachers**: User accounts for authentication, email/password/name
- **Sites**: Teaching locations, configurable per teacher (default: Marine Parade, Bishan)
- **Subjects**: Subject offerings, configurable per teacher (default: Chemistry, Physics)
- **Levels**: Student levels, configurable per teacher (default: Sec 1-4)
- **Batches**: Groups of students by subject, level, and site (belongs to teacher)
- **Students**: Individual students belonging to a batch
- **Journal Entries**: Timestamped notes about student progress, linked to students

### API Routes
- **Protected routes** (require authentication): `/api/auth/*`, `/api/batches`, `/api/students`, `/api/entries`, `/api/sites`, `/api/subjects`, `/api/levels`
- **Public routes** (for student portal): `/api/public/teacher/:teacherId/batches`, `/api/public/teacher/:teacherId/entries`

### Shared Code
- `shared/schema.ts`: Drizzle table definitions, relations, and Zod insert schemas
- `shared/routes.ts`: API route definitions with path patterns, HTTP methods, and Zod schemas for inputs/outputs

### Build System
- Development: Vite dev server with HMR, proxied through Express
- Production: Vite builds client to `dist/public`, esbuild bundles server to `dist/index.cjs`
- Database migrations: Drizzle Kit with `db:push` command

## Key Features

### Teacher Dashboard
- View all batches filtered by site
- Create/edit/delete batches with subject, level, and site
- Manage students within batches
- View student journal timelines
- Manage sites, subjects, and levels in settings

### Student Portal
- Teacher-specific URL: `/portal/:teacherId`
- 3-step flow: Select class → Verify name → Write entry
- Students can only see their teacher's classes
- Name verification against teacher's student list

## External Dependencies

### Database
- **PostgreSQL**: Primary database, connection via `DATABASE_URL` environment variable
- **Drizzle ORM**: Schema management and query building
- **Drizzle Kit**: Migration tooling

### Authentication
- **bcrypt**: Password hashing
- **express-session**: Session management
- **SESSION_SECRET**: Required environment secret for session encryption

### UI Framework
- **Radix UI**: Headless component primitives (dialogs, selects, tooltips, etc.)
- **Tailwind CSS**: Utility-first styling with custom theme configuration
- **Lucide React**: Icon library

### Third-Party Services
- No external API integrations currently configured
