# DevFlow

A full-stack developer project management tool — a lean, self-built alternative to tools like Linear or Jira, created as a hands-on learning project to move from Next.js documentation to a real, working, multi-user application.

## Overview

DevFlow lets a team sign in, create projects, manage tasks on a Kanban board, comment on tasks, invite teammates, and track activity — all backed by a real relational database and real authentication, not mock data.

The project was built incrementally, one feature at a time, with each addition introducing and reinforcing a specific full-stack concept (routing, server/client rendering, database relations, authentication, security, pagination, and UI design).

## Technologies Used

| Layer            | Technology                                | Purpose                                                              |
| ---------------- | ------------------------------------------ | --------------------------------------------------------------------- |
| Framework        | Next.js 16 (App Router)                   | Full-stack React framework — routing, server rendering, and API logic |
| Language         | TypeScript                                | Type safety across the frontend and backend                          |
| Database         | PostgreSQL (hosted on Neon)               | Relational data storage                                               |
| ORM              | Prisma 7                                  | Type-safe database queries and schema migrations                     |
| Authentication   | Auth.js (NextAuth v5) with GitHub OAuth   | Real multi-user sign-in, session management                          |
| Drag-and-drop    | dnd-kit                                   | Kanban board interactivity                                            |
| Styling          | Tailwind CSS v4                           | Utility-first styling, customized with brand colors                  |
| Hosting          | Vercel                                    | Production deployment                                                 |

## Core Features

- **Authentication** — real sign-in via GitHub OAuth; sessions stored in the database
- **Projects** — create, edit, and delete projects; each has an owner and members
- **Team management** — invite members by email, remove members, leave a project
- **Kanban board** — drag-and-drop tasks between To Do / In Progress / Done columns
- **Tasks** — create, edit, delete, assign to a team member, set due dates
- **Comments** — threaded discussion on individual tasks
- **Activity feed** — a running log of who did what and when, across the whole project
- **Filtering & search** — filter tasks by assignee/priority; debounced search across projects and tasks
- **Pagination** — projects list, task board, and activity feed all load incrementally
- **Stats dashboard** — task counts by status and priority, completion rate
- **Role-based permissions** — enforced at the server level, not just hidden UI
- **Loading states & error boundaries** — graceful loading skeletons and friendly error screens

## Architecture Highlights

**Server Components by default.** Most pages fetch data directly from the database inside the page component itself — no separate API layer needed for reads, which keeps database credentials off the client.

**Server Actions for writes.** Creating a task, inviting a member, updating a project — these are all Server Actions, functions that run only on the server but can be called directly from a form, without hand-building API routes.

**Client Components only where needed.** Interactive pieces — Kanban drag-and-drop, the search box, confirmation dialogs — are the only parts of the app that ship JavaScript to the browser.

**Relational data modeling.** A many-to-many relationship between Users and Projects (via a `ProjectMember` join table storing each person's role), one-to-many relationships for Tasks/Comments/Activity, and cascading deletes so removing a project cleanly removes everything that belongs to it.

**Security enforced server-side.** Every permission check (e.g. "only the owner can delete this project") is enforced inside the server action itself, not just by hiding a button in the UI.

---

## Getting Started

### Prerequisites

Make sure you have the following installed before you begin:

- [Node.js](https://nodejs.org/) v18 or later
- [Git](https://git-scm.com/)
- A free [Neon](https://neon.tech) account (PostgreSQL database)
- A [GitHub OAuth App](https://github.com/settings/developers) (for sign-in)

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/devflow.git
cd devflow
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up your database

1. Create a free project at [neon.tech](https://neon.tech)
2. From your Neon dashboard, copy **two** connection strings:
   - The **pooled** connection (contains `-pooler` in the hostname)
   - The **direct** connection (no `-pooler`)

### 4. Set up GitHub OAuth

1. Go to [github.com/settings/developers](https://github.com/settings/developers) → **New OAuth App**
2. Set the **Authorization callback URL** to:
   ```
   http://localhost:3000/api/auth/callback/github
   ```
3. Copy the generated **Client ID** and **Client Secret**

### 5. Configure environment variables

Create a `.env` file in the project root:

```bash
cp .env.example .env
```

A starter file is included with the expected variable names and placeholders.

Then fill in the values:

```env
DATABASE_URL="your-pooled-neon-connection-string"
DIRECT_URL="your-direct-neon-connection-string"

AUTH_SECRET="generate-with-npx-auth-secret"
AUTH_GITHUB_ID="your-github-oauth-client-id"
AUTH_GITHUB_SECRET="your-github-oauth-client-secret"
```

Generate a real value for `AUTH_SECRET`:

```bash
npx auth secret
```

### 6. Run database migrations

```bash
npx prisma migrate dev
npx prisma generate
```

### 7. Run the test suite

```bash
npm run test
```

### 8. Start the development server

```bash
npm run dev
```

Visit **[http://localhost:3000](http://localhost:3000)** — you should be redirected to sign in with GitHub, then land on your (empty) projects list.

---

## What This Project Demonstrates

- Designing and evolving a relational database schema over time via migrations
- Building a complete authentication system with a third-party OAuth provider
- Implementing real-time-feeling interactivity (drag-and-drop, optimistic UI updates) on top of a server-rendered app
- Debugging real production-style issues: stale build caches, framework version changes, database connection pooling, hydration mismatches
- Applying UI/UX principles: loading states, error handling, and a cohesive visual design system
- Practicing secure-by-default backend design, not just front-end validation

## Status

All core functionality is complete and working locally. Deployment to Vercel is in progress.