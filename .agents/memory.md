# Project Memory: srt-todo-list

## Project Overview
- **Name**: srt-todo-list
- **Description**: A todo list application.
- **Tech Stack**: React (Vite), Express.js, TypeScript, SQLite, Prisma ORM, Docker Compose, Vanilla CSS

## Current Status & Progress
- [x] Initialize project files
  - [x] Create workspace agent rules ([AGENTS.md](file:///c:/Users/ThangMap/Desktop/Repositories/srt-todo-list/.agents/AGENTS.md))
  - [x] Create project memory ([memory.md](file:///c:/Users/ThangMap/Desktop/Repositories/srt-todo-list/.agents/memory.md))
  - [x] Register custom skills from user profile ([skills.json](file:///c:/Users/ThangMap/Desktop/Repositories/srt-todo-list/.agents/skills.json))
- [x] Build and Verify Todo List Application
  - [x] Create SOLID and DI backend logic with Express and SQLite/Prisma
  - [x] Create React frontend with derived states, transitions, and premium animations
  - [x] Set up Docker Compose configuration isolating the backend container
  - [x] Validate CRUD, filter, and delete flows via automated browser subagent
- [x] Phase 2 Refactoring (Routing, DB Health Checks & Modular Client)
  - [x] Separate express routing setup into `TodoRouter` and `HealthRouter`
  - [x] Standardize database health check under health DI repository/service/controller pipeline
  - [x] Organize React client into dedicated hooks (`useTodos`) and subcomponents (`TodoItem`, `TodoList`, `TodoForm`, `FilterTabs`)
  - [x] Install packages locally and run prisma generation on host to fix workspace typings
  - [x] Lock esbuild overrides in package.json to solve nested vulnerabilities
- [x] Phase 3 Refactoring (Zod, HTTP2, DTO/DAO & Strict Client Types)
  - [x] Implement schema validations via Zod schemas (`CreateTodoSchema`, `UpdateTodoSchema`)
  - [x] Standardize controllers to use readable `http2.constants` for response statuses
  - [x] Create DTO and DAO directories to segregate API boundaries vs persistence data records
  - [x] Update repository update signature to consume `UpdateTodoDto` directly
  - [x] Enforce strict client-side typing, casting responses and resolving unused React imports
  - [x] Exclude build modules from Docker build context by adding `.dockerignore`

## Decisions & Learnings
- **2026-07-05**: Initialized the project repository with Workspace Rules and Project Memory, enforcing that the agent must always reference and update the project memory. Also registered the custom skills found in the `C:/Users/ThangMap/.agents/skills` directory so they are loaded automatically.
- **2026-07-05 (Backend Module Resolution)**: Configured backend TS compiler target as CommonJS to play nicely with `ts-node-dev` and extensionless file paths in development, preventing runtime module loader errors.
- **2026-07-05 (Alpine Prisma Dependency)**: Added `openssl` and `libc6-compat` to the Dockerfile Alpine base layer to support the Prisma schema engine.
- **2026-07-05 (Docker Network Isolation)**: Bypassed exposing the Express server port (3000) directly to the host machine. Instead, we routed API traffic over the internal Docker bridge network via Vite's proxy, securing the backend.
- **2026-07-05 (SOLID Health Check DI)**: Structured database check logic under standard SOLID DI boundaries (HealthRepository -> HealthService -> HealthController -> HealthRouter) instead of leaving raw database query checks inside the main App middleware initialization block.
- **2026-07-05 (Modular React Client)**: Split client concerns (data orchestration vs UI layout) by wrapping state updates inside a custom `useTodos` hook and decomposing the layout into small single-purpose components.
- **2026-07-05 (IDE Typings & Security Overrides)**: Fixed local editor TypeScript resolution errors by running prisma client generation locally on the host. Patched esbuild nested dependency vulnerabilities by adding overrides rules.
- **2026-07-05 (Zod Request Validation & HTTP2 Statuses)**: Decoupled controllers from raw magic numbers by introducing `http2.constants` and enforced request validation rules at controller entries using Zod schema safe parses.
- **2026-07-05 (DTO/DAO Separation)**: Segregated representation structures by introducing a `dto` folder for network payloads and a `dao` folder for data layer interfaces. Used `UpdateTodoDto` directly in the repository layer to unify updating formats.
- **2026-07-05 (Strict Client Typing & Dockerignore)**: Verified zero-error client/server builds by running compilation tests. Saved 290MB of container transfer size by adding `.dockerignore` to block local host modules.

## Next Steps
- [ ] Await user review of refactored codebase, Zod validations, DTO/DAO typings, and verification checks.
