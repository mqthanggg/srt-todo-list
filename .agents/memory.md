# Project Memory: srt-todo-list

## Project Overview
- **Name**: srt-todo-list
- **Description**: A todo list application.
- **Tech Stack**: React (Vite), Express.js, TypeScript, SQLite, Prisma ORM, Docker Compose, Vanilla CSS

## Current Status & Progress
- [x] Initialize project files
- [x] Build and Verify Todo List Application (Phases 1–3)
- [x] Phase 4: Todo Groups, Calendar Scheduling, Caching & Dashboard
  - [x] Schema: Add `TodoGroup`, `dueDate`, `completedAt`, `startTime`, `endTime` to Prisma
  - [x] Migrations applied on host with `prisma migrate dev`
  - [x] `TodoStatus` enum: `pending | active | overdue | completed` (computed in `TodoDao.ts`)
  - [x] Directory restructuring:
    - `repositories/interfaces/` — all `I*.ts` repository interfaces
    - `repositories/implementations/` — all `Prisma*.ts` implementations
    - `services/interfaces/` — all `I*.ts` service interfaces
    - `services/implementations/` — all concrete service classes
  - [x] `MemoryCache.ts` — prefix-invalidation in-memory cache
  - [x] `TodoGroupService`, `TodoGroupController`, `TodoGroupRouter` wired in `app.ts`
  - [x] `app.ts` updated with full DI graph for todos, groups, and health
  - [x] Server compiles with zero TypeScript errors
  - [x] Frontend: `Sidebar.tsx`, `Dashboard.tsx`, `CalendarView.tsx` built and wired in `App.tsx`
  - [x] Host verification: `npm run build:server` and `npm run build:client` passing
  - [x] Docker verification: `docker compose up --build --renew-anon-volumes` successful
  - [x] Navigation moved to horizontal top bar (`Sidebar.tsx` + `index.css` top-nav styles)
  - [x] All Tasks editing expanded: title, due date, start/end time, group, and status are all editable
  - [x] User-settable todo status supported with backend `manualStatus` override field
  - [x] Group detail UI added (`GroupDetailsPanel.tsx`) with per-group task breakdown
  - [x] Test seed script added and executed for local DB (`scripts/seed-test-data.cjs`)
  - [x] All Tasks layout widened and made responsive so Group Details stacks below the task list on narrower viewports
  - [x] All Tasks search bar added above filter buttons for title search
  - [x] Group Details cards updated to reuse dashboard-style circular completion and metric cards
  - [x] Light-mode contrast fixes applied for task/group titles, dashboard totals, and calendar labels
  - [x] Historical seed data added and applied to local SQLite DBs for dashboard completion-rate graph checks
  - [ ] Git commit Phase 4 changes

## Directory Structure (Server)
```
src/server/
  repositories/
    interfaces/       ITodoRepository.ts, ITodoGroupRepository.ts, IHealthRepository.ts
    implementations/  PrismaTodoRepository.ts, PrismaTodoGroupRepository.ts, PrismaHealthRepository.ts
  services/
    interfaces/       ITodoService.ts, ITodoGroupService.ts, IHealthService.ts
    implementations/  TodoService.ts, TodoGroupService.ts, HealthService.ts
  controllers/        TodoController.ts, TodoGroupController.ts, HealthController.ts
  routers/            TodoRouter.ts, TodoGroupRouter.ts, HealthRouter.ts
  dao/                TodoDao.ts, TodoGroupDao.ts
  dto/                TodoDto.ts
  utils/              MemoryCache.ts
  app.ts
```

## Decisions & Learnings
- **2026-07-05**: Initialized project with Workspace Rules and Project Memory.
- **2026-07-05 (Alpine Prisma)**: Added `openssl` and `libc6-compat` to Dockerfile Alpine base.
- **2026-07-05 (Docker Network Isolation)**: API traffic routed over internal Docker bridge via Vite proxy.
- **2026-07-05 (SOLID Health Check DI)**: HealthRepository → HealthService → HealthController → HealthRouter.
- **2026-07-05 (Zod & HTTP2)**: Schema validation with Zod; readable status codes with `http2.constants`.
- **2026-07-05 (DTO/DAO Separation)**: `dto/` for network payloads, `dao/` for persistence data contracts.
- **2026-07-05 (Stale Prisma Client)**: IDE TS lints appear stale until `prisma generate` or `prisma migrate dev` runs to regenerate the Prisma client type definitions.
- **2026-07-05 (Directory Restructuring)**: Separated interfaces from implementations under `interfaces/` and `implementations/` subdirectories in both `repositories/` and `services/`. Old root-level flat files must be deleted after migration.
- **2026-07-05 (TodoStatus Computation)**: Computed at repository layer via `computeTodoStatus()` helper in `TodoDao.ts` — eliminates need for the service layer to run date comparisons.
- **2026-07-05 (startTime/endTime for Calendar)**: Added HH:mm string fields to Todo model to enable calendar time-span rendering in the frontend without storing full DateTime objects.
- **2026-07-05 (TodoStatus semantics fix)**: Adjusted status computation to treat todos without `endTime` as due at end-of-day and to mark `active` only for due-today todos that have started (based on optional `startTime`).
- **2026-07-05 (Local Prisma env)**: `prisma migrate dev` on host requires explicit `DATABASE_URL` when no `.env` is present.
- **2026-07-05 (DAO boundary cleanup)**: Moved `computeTodoStatus()` out of `dao/TodoDao.ts` into `services/implementations/TodoStatusService.ts` so DAO files remain data contracts and processing logic lives in service layer.
- **2026-07-05 (Manual status override)**: Added `Todo.manualStatus` in Prisma schema and update/create DTO flow to allow explicit user status selection (`pending|active|overdue|completed`) while preserving computed fallback.
- **2026-07-05 (Manual status strategy finalized)**: `status` remains computed, `manualStatus` is optional override, and `displayStatus` is resolved as `manualStatus ?? status` for client rendering.
- **2026-07-05 (All Tasks UX expansion)**: Edit mode now supports full field updates (title, due date, start/end time, group, status) instead of title-only edits.
- **2026-07-05 (Group detail visualization)**: Added dedicated UI section that renders each group with description, aggregate metrics, and task previews.
- **2026-07-05 (Validation hardening)**: Added API-level constraints for due date not in the past and start/end time ordering; added DB check constraints for time range and manual status enum values.
- **2026-07-05 (Theme support)**: Added dark/light mode toggle with token-driven styling via app shell data-theme.
- **2026-07-05 (Seed cleanup)**: Removed temporary `scripts/seed-test-data.cjs` after one-time seeding.
- **2026-07-06 (All Tasks layout polish)**: Increased All Tasks content width, widened Group Details, and added a breakpoint that moves Group Details below the todo list with top margin on narrower viewports.
- **2026-07-06 (Search UX)**: Added title search above task filter buttons using deferred client-side filtering over the already-fetched filtered todo set, preserving existing server ETag request keys.
- **2026-07-06 (Shared progress ring)**: Extracted dashboard circular completion UI into `CircularProgress.tsx` and reused it in Group Details.
- **2026-07-06 (Historical seed data)**: Expanded `scripts/seed-default-data.cjs` with past-dated completed and incomplete todos for dashboard completion-rate graph verification; seeded `file:./dev.db` and `file:./prisma/data/dev.db`.

## Next Steps
- [ ] Git commit Phase 4 backend changes
- [ ] Verify full application behavior in browser (theme toggle, top-nav interactions, All Tasks search/filter/edit/save flow, responsive Group Details stacking, manual status override behavior)

## ETag & Client Cache Conventions (2026-07-06)
- **Centralized server ETag:** `ETagService` (src/server/services/implementations/ETagService.ts) generates weak ETags from request-shaped payloads (include filters/pagination in the fingerprint).
- **Server contract:** Controllers set `ETag` header from service results and return `304 Not Modified` when `If-None-Match` matches the current ETag.
- **Client cache:** `etagCache` (src/client/utils/etagCache.ts) stores `{ key -> etag, payload }`. Keys are built with `buildCacheKey(...)` (src/client/utils/cacheKeys.ts).
- **Keying rule:** Always derive client cache keys from the request shape (scope + filter + offset + limit). Do NOT try to compute ETags client-side — the client must preserve and return the server-provided ETag for that cache key.
- **Invalidation:** After mutations (create/update/delete) invalidate affected prefixes via `etagCache.invalidatePrefix('todos:')` or server-side `memoryCache.invalidate('todos:')` so stale ETags are not reused.
- **Pagination:** Include pagination params in ETag payload/key so page-specific ETags are used (we enforce `limit`/`offset` in `TodoService`).
- **Optimizations:** For very large collections prefer deriving ETag from lightweight metadata (count + max(updatedAt) + version) rather than hashing full JSON.
- **Dev tip:** For debugging add a temporary `X-Cache-Key` header in dev mode to confirm client/server key alignment.
