# srt-todo-list

Lightweight Todo List application (React + Vite frontend, Express + Prisma backend, SQLite) with grouping, calendar views, ETag-based caching, pagination, and Docker support.

---

## Quick summary
- Purpose: a Todo List app that supports create/read/update/delete (CRUD), grouping, calendar scheduling, filtering, and client/server caching using ETags.
- Stack: React, Vite, TypeScript, Express, Prisma, SQLite, Docker (Compose).

## Tasks
Basic requirements:
- *Viewing a list of todos* — implemented (All Tasks view, [src/client/components/TodoList.tsx](src/client/components/TodoList.tsx)).
- *Creating a new todo*— implemented (Quick create modal / `addTodo` hook).
- *Updating an existing todo*— implemented (full-field edit in All Tasks list).
- *Deleting a todo*— implemented (delete endpoints + client flows).
- *Marking a todo as completed/incompleted* — implemented (toggle + update flows).
- *Searching todos by title and filtering them based on the status*— implemented (filter tabs and server-side status filter).

Technical requirements:
- *Language / framework*: TypeScript + React (client), TypeScript + Express (server).
- *Clear code organization*: Repositories / Services / Controllers on server; Components / Hooks / Utils on client.
- *Handle invalid input*: API uses schema validation (Zod) and server-side checks.
- *README file*: (this file)

Recommended tasks:
- *Pagination*: implemented server-side offset/limit for `GET /api/todos` (max 8/page) and client paging.
- *Responsive UI*: layout and calendar are responsive.
- *Docker*: `docker-compose.yml` provided to run frontend + backend.
- *Unit tests*: not included yet.
- *Deployment*: not included yet.

---

## What we implemented (high-level)
- Server
  - DI architecture (repositories -> services -> controllers).
  - `Todo` / `TodoGroup` endpoints with create/read/update/delete.
  - In-memory `MemoryCache` used for TTL caching and prefix invalidation.

- Client
  - React + TypeScript with componentized UI (Calendar, Dashboard, Sidebar, TodoList, TodoItem, TodoForm).
  - Hooks split by domain (`src/client/hooks/todo/*`, `src/client/hooks/todoGroup/*`).
  - Pagination UI for All Tasks and per-group lists.

---

## Code organization

Top-level layout:

```
src/
  client/
    components/     # React UI components (CalendarView, Dashboard, Sidebar, TodoList...)
    hooks/          # Domain hooks (todo, todoGroup)
    utils/          # Small utilities (etagCache, cacheKeys)
    App.tsx
  server/
    controllers/    # Express controllers
    repositories/   # Prisma repository implementations + interfaces
    services/       # Business logic and ETagService
    routers/        # Router factories
    utils/          # MemoryCache and helpers
    index.ts / app.ts
Dockerfile
docker-compose.yml
package.json
```

## Run locally (development)

Prerequisites: Node 18+ (we used Node 20 in Dockerfile), npm, optional: Docker.

Install dependencies:

```bash
npm ci
npm run prisma:generate
# If you need to create/migrate the DB locally:
npm run prisma:migrate
# Seed data (optional):
npm run prisma:seed
```

Run client and server concurrently in development (two terminals):

```bash
npm run dev:server   # runs server with ts-node-dev (port 3000 internal)
npm run dev:client   # runs Vite dev server (http://localhost:5173)
```

Docker (recommended simple run):

```bash
docker compose up -d --build
# Frontend: http://localhost:5173
# Backend is internal to the compose network by default. Adjust docker-compose.yml if you need host exposure.
```

Production build and start:

```bash
npm run build
npm start
```

---
