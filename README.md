# Ridgeway College — Campus Registry

A college management system built with Next.js (App Router) and MongoDB. It supports
three roles — **admin (registrar)**, **teacher (faculty)**, and **student** — each with
their own dashboard.

## Features

- Email/password login with JWT sessions stored in an httpOnly cookie
- Role-based route protection via Next.js middleware
- **Admin:** manage students and faculty, create/edit courses, assign teachers,
  manage course rosters, post notices, view campus-wide stats
- **Teacher:** view assigned courses, mark daily attendance for a roster, post notices
- **Student:** view enrolled courses, view their own attendance record, read notices

## Tech stack

- Next.js 14 (App Router, Route Handlers, Middleware)
- MongoDB + Mongoose
- Tailwind CSS
- `jose` for edge-compatible JWT signing/verification
- `bcryptjs` for password hashing

## Getting started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env.local` and fill in your own values:

   ```bash
   cp .env.example .env.local
   ```

   - `MONGODB_URI` — connection string for MongoDB (local or [Atlas](https://www.mongodb.com/atlas))
   - `JWT_SECRET` — any long random string

3. **Seed demo data** (creates one admin, one teacher, one student, and a sample course)

   ```bash
   npm run seed
   ```

   This prints the demo credentials to the console:

   | Role    | Email                | Password   |
   |---------|-----------------------|------------|
   | Admin   | admin@ridgeway.edu    | admin123   |
   | Teacher | teacher@ridgeway.edu  | teacher123 |
   | Student | student@ridgeway.edu  | student123 |

4. **Run the dev server**

   ```bash
   npm run dev
   ```

   Visit `http://localhost:3000` — you'll be redirected to `/login`.

## Project structure

```
app/
  api/                Route handlers (auth, users, courses, attendance, notices)
  dashboard/           Role-aware dashboard pages
  login/               Login page
lib/
  mongodb.js           Cached Mongoose connection
  auth.js              JWT session signing/verification + cookie helpers
  apiAuth.js           Shared "require a session/role" guard for API routes
models/                Mongoose schemas: User, Course, Attendance, Notice
components/            Shared UI: Sidebar, Modal, PageHeader, StatCard
middleware.js          Edge middleware protecting /dashboard and /login
scripts/seed.js        Demo data seeder
```

## Notes on the data model

A single `User` collection holds admins, teachers, and students, distinguished by a
`role` field — this keeps auth simple while still letting role-specific fields
(`yearOfStudy`, `designation`, etc.) live alongside the shared ones. `Course` documents
reference a `teacher` and an array of enrolled `students`. `Attendance` stores one
document per course/date with a per-student present/absent entry, enforced unique by a
compound index so re-marking the same day updates rather than duplicates.

## Extending this further

- Add password reset / email verification
- Add a grades/exam-results module (a `Grade` model following the same pattern as `Attendance` would fit well)
- Add file uploads for student ID photos or assignment submissions
- Add pagination to the students/teachers tables once rosters grow large
