# Monorepo Template (.NET 8 + React/Vite/Storybook) Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a production-ready monorepo template with a .NET 8 backend and a pnpm-managed React + Vite + Storybook frontend.

**Architecture:** Keep backend and frontend isolated by toolchain but unified by repository standards, CI, and contract sharing. Use layered backend projects (`Domain`, `Application`, `Infrastructure`, `Api`) and frontend pnpm workspaces (`apps`, `packages`) for scalable growth. Prioritize deterministic tooling, fast onboarding, and strict quality gates.

**Tech Stack:** .NET 8, ASP.NET Core Web API, xUnit, FluentAssertions, React, Vite, TypeScript, Storybook, pnpm, ESLint, Prettier, Playwright, GitHub Actions, Docker.

---

## Approach Options

1. **Lightweight monorepo (recommended)**  
   - Native .NET solution + pnpm workspaces + shared scripts at root.  
   - Pros: simple, transparent, low maintenance.  
   - Cons: fewer built-in graph/caching features than full monorepo frameworks.

2. **Nx-based monorepo**  
   - Nx for task graph, caching, and generators across backend/frontend.  
   - Pros: strong orchestration for large teams.  
   - Cons: higher complexity and framework lock-in.

3. **Turborepo + custom .NET wiring**  
   - Turbo for frontend tasks, custom scripts for .NET orchestration.  
   - Pros: fast frontend pipelines.  
   - Cons: uneven tooling model across stacks.

**Recommendation:** Start with Option 1. It is the best default for a long-lived template and easiest for new contributors.

## Target Repository Structure

```text
/
|-- .editorconfig
|-- .gitignore
|-- global.json
|-- Directory.Build.props
|-- Directory.Packages.props
|-- package.json
|-- pnpm-workspace.yaml
|-- pnpm-lock.yaml
|-- .npmrc
|-- docs/
|   |-- adr/
|   `-- plans/
|-- backend/
|   |-- SharpMind.sln
|   |-- src/
|   |   |-- SharpMind.Domain/
|   |   |-- SharpMind.Application/
|   |   |-- SharpMind.Infrastructure/
|   |   `-- SharpMind.Api/
|   `-- tests/
|       |-- SharpMind.UnitTests/
|       `-- SharpMind.IntegrationTests/
|-- frontend/
|   |-- apps/
|   |   `-- web/
|   |       |-- src/
|   |       `-- .storybook/
|   `-- packages/
|       |-- ui/
|       |-- api-client/
|       |-- eslint-config/
|       `-- tsconfig/
|-- scripts/
|   |-- bootstrap.ps1
|   |-- test-all.ps1
|   `-- generate-api-client.ps1
`-- .github/
    `-- workflows/
        |-- ci.yml
        `-- preview-storybook.yml
```

## Implementation Plan

### Task 1: Repository Baseline and Toolchain Pinning

**Files:**
- Create: `.editorconfig`, `global.json`, `Directory.Build.props`, `Directory.Packages.props`, `package.json`, `pnpm-workspace.yaml`, `.npmrc`
- Modify: `.gitignore`, `README.md`

**Step 1:** Define root conventions and pinned versions (`.NET SDK`, `node`, `pnpm`).  
**Step 2:** Configure deterministic dependency behavior (`pnpm-lock.yaml`, strict peer checks as needed).  
**Step 3:** Add top-level scripts for install, build, lint, test, and format.  
**Step 4:** Verify commands run: `dotnet --version`, `pnpm --version`, `pnpm install --frozen-lockfile`.  
**Step 5:** Commit baseline config.

### Task 2: Backend Solution Scaffold (.NET 8)

**Files:**
- Create: `backend/SharpMind.sln`, backend source/test project files and starter code
- Test: backend unit/integration test projects

**Step 1:** Scaffold `Domain`, `Application`, `Infrastructure`, `Api` projects and add references.  
**Step 2:** Add `Program.cs` with health endpoint and standard middleware (`ProblemDetails`, logging, versioning).  
**Step 3:** Add initial tests (unit + API smoke integration).  
**Step 4:** Verify: `dotnet build backend/SharpMind.sln`, `dotnet test backend/SharpMind.sln`.  
**Step 5:** Commit backend scaffold.

### Task 3: Frontend Workspace Scaffold (React + Vite + Storybook)

**Files:**
- Create: `frontend/apps/web/*`, `frontend/packages/ui/*`, `frontend/packages/eslint-config/*`, `frontend/packages/tsconfig/*`
- Test: frontend unit test config and Storybook smoke checks

**Step 1:** Create pnpm workspace layout under `frontend/apps` and `frontend/packages`.  
**Step 2:** Initialize React + Vite app in `frontend/apps/web`.  
**Step 3:** Add UI package and Storybook setup in web app using shared UI components.  
**Step 4:** Configure TypeScript path aliases and shared lint/format settings.  
**Step 5:** Verify: `pnpm -C frontend install`, `pnpm -C frontend -r build`, `pnpm -C frontend --filter web storybook --smoke-test`.  
**Step 6:** Commit frontend scaffold.

### Task 4: API Contract and Client Generation

**Files:**
- Create: `frontend/packages/api-client/*`, `scripts/generate-api-client.ps1`
- Modify: backend API OpenAPI configuration, frontend web data-access wiring

**Step 1:** Expose OpenAPI spec from backend.  
**Step 2:** Generate typed TS client into `frontend/packages/api-client` via script.  
**Step 3:** Add CI check to ensure generated client is up to date.  
**Step 4:** Verify: run generation script and frontend build/tests.  
**Step 5:** Commit contract-sharing flow.

### Task 5: Quality Gates and Developer Ergonomics

**Files:**
- Create/Modify: lint configs, test configs, pre-commit hooks, scripts

**Step 1:** Add backend analyzers and treat warnings policy (as appropriate for template strictness).  
**Step 2:** Add frontend ESLint + Prettier + testing configuration (Vitest + Testing Library).  
**Step 3:** Add pre-commit hooks for changed files (lint + unit tests).  
**Step 4:** Verify local one-shot checks with `scripts/test-all.ps1`.  
**Step 5:** Commit quality gate setup.

### Task 6: CI/CD Pipelines

**Files:**
- Create: `.github/workflows/ci.yml`, `.github/workflows/preview-storybook.yml`

**Step 1:** Add CI matrix for backend and frontend caches (`dotnet` and `pnpm`).  
**Step 2:** Run lint/build/test jobs in parallel.  
**Step 3:** Publish Storybook as preview artifact/page (depending on hosting choice).  
**Step 4:** Verify workflow locally where possible, then via PR run.  
**Step 5:** Commit CI pipelines.

### Task 7: Local Runtime and Documentation

**Files:**
- Create: `docker-compose.yml` (optional but recommended), `scripts/bootstrap.ps1`, docs files
- Modify: `README.md`, `docs/adr/*`

**Step 1:** Add bootstrap script for first-time setup (`dotnet restore`, `pnpm install`, env templates).  
**Step 2:** Optionally add containerized runtime for backend dependencies (for example, PostgreSQL).  
**Step 3:** Document dev flow, architecture boundaries, and release/checklist instructions.  
**Step 4:** Verify clean-machine setup path from docs only.  
**Step 5:** Commit docs and bootstrap flow.

## Definition of Done

- One command bootstraps dependencies for both stacks.
- Backend builds/tests pass on .NET 8.
- Frontend builds/tests/storybook pass via pnpm.
- Typed API client is generated and wired into frontend.
- CI validates everything on pull requests.
- README and docs are enough for a new contributor to start in under 15 minutes.
