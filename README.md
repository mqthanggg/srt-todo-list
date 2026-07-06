# srt-todo-list

Lightweight Todo List application (React + Vite frontend, Express + Prisma backend, SQLite) with grouping, calendar views, ETag-based caching, pagination, and Docker support.

---

## Quick summary
- Purpose: a Todo List app that supports create/read/update/delete (CRUD), grouping, calendar scheduling, filtering, and client/server caching using ETags.
- Stack: React, Vite, TypeScript, Express, Prisma, SQLite, Docker (Compose).

## Assignment mapping (Đề bài)
Yêu cầu cơ bản:
- Hiển thị danh sách công việc — implemented (All Tasks view, [src/client/components/TodoList.tsx](src/client/components/TodoList.tsx)).
- Thêm công việc mới — implemented (Quick create modal / `addTodo` hook).
- Chỉnh sửa công việc — implemented (full-field edit in All Tasks list).
- Xóa công việc — implemented (delete endpoints + client flows).
- Đánh dấu hoàn thành/chưa hoàn thành — implemented (toggle + update flows).
- Tìm kiếm / Lọc theo trạng thái — implemented (filter tabs and server-side status filter).

Yêu cầu kỹ thuật:
- Ngôn ngữ / framework: TypeScript + React (client), TypeScript + Express (server).
- Tổ chức mã nguồn rõ ràng: Repositories / Services / Controllers on server; Components / Hooks / Utils on client.
- Xử lý dữ liệu không hợp lệ: API uses schema validation (Zod) and server-side checks.
- README hướng dẫn cách chạy dự án: (this file)

Khuyến khích (đã thực hiện những phần được đánh dấu):
- Phân trang: implemented server-side offset/limit for `GET /api/todos` (max 8/page) and client paging.
- Responsive UI: layout and calendar are responsive.
- Docker: `docker-compose.yml` provided to run frontend + backend.
- Unit tests: not included yet (TODO).
- Deployment: not included yet (TODO).

---

## What we implemented (high-level)
- Server
  - DI architecture (repositories -> services -> controllers).
  - `Todo` / `TodoGroup` endpoints with create/read/update/delete.
  - Pagination and ETag support for conditional responses.
  - `ETagService` centralizes ETag generation: [src/server/services/implementations/ETagService.ts](src/server/services/implementations/ETagService.ts).
  - In-memory `MemoryCache` used for TTL caching and prefix invalidation.

- Client
  - React + TypeScript with componentized UI (Calendar, Dashboard, Sidebar, TodoList, TodoItem, TodoForm).
  - Hooks split by domain (`src/client/hooks/todo/*`, `src/client/hooks/todoGroup/*`).
  - Centralized client caching: `etagCache` and `buildCacheKey` utilities in `src/client/utils/` used by hooks.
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

Key files:
- `src/server/services/implementations/ETagService.ts` — centralized server ETag logic.
- `src/client/utils/etagCache.ts` — centralized client-side ETag + payload cache.
- `src/client/utils/cacheKeys.ts` — `buildCacheKey(...)` used to key caches consistently.

---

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

## Caching & ETag flow summary
- Server generates ETag per request-shape (includes filter/offset/limit) using `ETagService`.
- Client stores `etag` + `payload` in `etagCache` under keys built with `buildCacheKey(...)`.
- Client sends `If-None-Match` with stored ETag for conditional GETs and handles `304 Not Modified` by reading local payload.
- Mutations must invalidate caches (both server `memoryCache` and client `etagCache.invalidatePrefix('todos:')`).

Notes: See `src/client/hooks/todo/useTodoData.ts` and `src/client/hooks/todoGroup/useTodoGroupData.ts` for example usage.

---

## Commit plan (suggested grouping)
Create incremental commits grouped by feature; run the commands shown in each step.

1) Add server ETag service and refactor services

Message: `feat(server): centralize ETag generation (ETagService) and inject into services`

Files to stage (examples):
```
src/server/services/interfaces/IETagService.ts
src/server/services/implementations/ETagService.ts
src/server/services/implementations/TodoService.ts
src/server/services/implementations/TodoGroupService.ts
src/server/app.ts
```

2) Add client-side caching helpers and refactor hooks

Message: `feat(client): add etagCache + cacheKeys and refactor todo hooks`

Files to stage:
```
src/client/utils/etagCache.ts
src/client/utils/cacheKeys.ts
src/client/hooks/todo/useTodoData.ts
src/client/hooks/todoGroup/useTodoGroupData.ts
```

3) UI/UX improvements (calendar, dashboard, group panel, top nav)

Message: `feat(ui): calendar redesign, dashboard stats, group details and centered create action`

Files to stage (examples):
```
src/client/components/CalendarView.tsx
src/client/components/Dashboard.tsx
src/client/components/GroupDetailsPanel.tsx
src/client/components/Sidebar.tsx
src/client/App.tsx
src/client/index.css
```

4) Seeds, Docker, misc config

Message: `chore: add seed script, Dockerfile and docker-compose tweaks`

Files to stage:
```
scripts/seed-default-data.cjs
Dockerfile
docker-compose.yml
package.json (if modified)
```

Example git commands (run from repo root):

```bash
# create a branch
git checkout -b feature/phase4

# commit 1
git add <files for commit 1>
git commit -m "feat(server): centralize ETag generation (ETagService) and inject into services"

# commit 2
git add <files for commit 2>
git commit -m "feat(client): add etagCache + cacheKeys and refactor todo hooks"

# commit 3
git add <files for commit 3>
git commit -m "feat(ui): calendar redesign, dashboard stats, group details and centered create action"

# commit 4
git add <files for commit 4>
git commit -m "chore: add seed script, Dockerfile and docker-compose tweaks"

# push branch to origin
git push -u origin feature/phase4
```

---

## Next recommended work
- Add unit tests for services and hooks.
- Add CI (GitHub Actions) to run TypeScript compile and lint on PRs.
- Add production deployment instructions (Heroku/Vercel/Azure) and update Dockerfile for production image.

---

If you want, I can now:
- create this README file in the repo (already done),
- run the git steps and create the commits locally and push (I can run the git commands for you), or
- create a single pull request branch and open a PR draft with these grouped commits.

Which would you like me to do next?
