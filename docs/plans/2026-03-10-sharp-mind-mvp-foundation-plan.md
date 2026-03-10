# Sharp Mind MVP Foundation Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build the first executable vertical slice of Sharp Mind around a local workspace, section-based note editing, section-linked cards, and product-ready architecture for stale mechanics, import/export, AI proposals, and future sync.

**Architecture:** Keep the app desktop-first and local-first in this phase. Implement a clear domain backbone in the frontend app first: notes contain explicit sections, cards belong to sections, and card creation happens through draft proposals with manual approval. Delay cloud sync and desktop shell integration, but structure the code so local SQLite, MCP, and sync changesets can be added without rewriting the model.

**Tech Stack:** React, TypeScript, Vite, Storybook, SQLite-ready domain modeling, markdown import/export boundaries, Vitest, ESLint.

---

### Task 1: Restore Planning Docs Baseline

**Files:**
- Create: `docs/plans/2026-03-10-sharp-mind-architecture-design.md`
- Create: `docs/plans/2026-03-10-sharp-mind-mvp-foundation-plan.md`

**Step 1: Create the plans directory**

Run: `New-Item -ItemType Directory -Force docs/plans`
Expected: `docs/plans` exists.

**Step 2: Add the approved architecture design document**

Write the full agreed product design to `docs/plans/2026-03-10-sharp-mind-architecture-design.md`.

**Step 3: Add this implementation plan**

Write the full plan to `docs/plans/2026-03-10-sharp-mind-mvp-foundation-plan.md`.

**Step 4: Commit the planning baseline**

```bash
git add docs/plans
git commit -m "docs: add sharp mind architecture and foundation plans"
```

### Task 2: Reshape Frontend App Around the Product Shell

**Files:**
- Modify: `frontend/apps/web/src/App.tsx`
- Modify: `frontend/apps/web/src/App.css`
- Modify: `frontend/apps/web/src/index.css`
- Modify: `frontend/apps/web/src/App.stories.tsx`
- Create: `frontend/apps/web/src/app/AppShell.tsx`
- Create: `frontend/apps/web/src/app/AppShell.css`
- Create: `frontend/apps/web/src/app/model.ts`
- Test: `frontend/apps/web/src/App.stories.tsx`

**Step 1: Write a small fake domain model for the first UI slice**

Create `frontend/apps/web/src/app/model.ts` with typed demo data for:
- one note
- several sections
- several cards tied to sections
- at least one `possibly_stale` card

**Step 2: Build the app shell component**

Create `frontend/apps/web/src/app/AppShell.tsx` with a desktop-first layout:
- left library tree
- center note workspace
- either right-side cards panel or tabs-based note/cards experiment scaffold

**Step 3: Style the shell**

Create `frontend/apps/web/src/app/AppShell.css` so the app visually reflects:
- section-based note editing
- cards bound to the current note only
- visible section boundaries
- `possibly_stale` status

**Step 4: Replace the placeholder app entry**

Update `frontend/apps/web/src/App.tsx` to render `AppShell`.

**Step 5: Simplify and align global styles**

Update `frontend/apps/web/src/App.css` and `frontend/apps/web/src/index.css` so they support the new shell cleanly and remove any leftover placeholder assumptions.

**Step 6: Update Storybook to showcase the shell**

Modify `frontend/apps/web/src/App.stories.tsx` so Storybook renders the same app shell and becomes the living UI prototype for design exploration.

**Step 7: Verify the visual shell**

Run:
- `pnpm --dir frontend/apps/web build`
- `pnpm --dir frontend/apps/web build-storybook`

Expected:
- app builds
- storybook builds
- no unresolved imports or CSS regressions

**Step 8: Commit the app shell**

```bash
git add frontend/apps/web/src
git commit -m "feat: add sharp mind mvp shell"
```

### Task 3: Introduce Explicit Domain Boundaries in the Frontend

**Files:**
- Create: `frontend/apps/web/src/domain/workspace.ts`
- Create: `frontend/apps/web/src/domain/note.ts`
- Create: `frontend/apps/web/src/domain/section.ts`
- Create: `frontend/apps/web/src/domain/card.ts`
- Create: `frontend/apps/web/src/domain/review.ts`
- Create: `frontend/apps/web/src/domain/ai-proposal.ts`
- Create: `frontend/apps/web/src/domain/index.ts`
- Test: `frontend/apps/web/src/domain/*.test.ts`

**Step 1: Write failing tests for the first domain invariants**

Create tests that assert:
- a note contains ordered flat sections only
- a card belongs to one note and one section
- section heading is optional
- stale marking affects only cards from the changed section

**Step 2: Run the tests to verify failures**

Run: `pnpm --dir frontend/apps/web vitest run`
Expected: failures because the domain modules do not exist yet.

**Step 3: Implement the minimum domain types and helpers**

Create the domain modules with explicit interfaces/types and small pure functions for:
- creating sections
- attaching cards to sections
- marking section cards stale

**Step 4: Re-run tests**

Run: `pnpm --dir frontend/apps/web vitest run`
Expected: tests pass.

**Step 5: Commit the domain backbone**

```bash
git add frontend/apps/web/src/domain
git commit -m "feat: add sharp mind domain model"
```

### Task 4: Prototype Section Editing and Cards-by-Section UX

**Files:**
- Create: `frontend/apps/web/src/features/note-workspace/NoteWorkspace.tsx`
- Create: `frontend/apps/web/src/features/note-workspace/SectionCard.tsx`
- Create: `frontend/apps/web/src/features/note-workspace/CardsPanel.tsx`
- Create: `frontend/apps/web/src/features/note-workspace/NoteWorkspace.css`
- Modify: `frontend/apps/web/src/app/AppShell.tsx`
- Test: `frontend/apps/web/src/features/note-workspace/*.stories.tsx`

**Step 1: Build a visual section list**

Implement a note workspace that renders:
- flat ordered sections
- optional section heading
- rich-body placeholder area
- add section affordance

**Step 2: Build the cards panel for the current note**

Render only cards tied to the current note, grouped by source section.

**Step 3: Show stale state in the note context**

Cards linked to stale sections must visibly show `possibly_stale`.

**Step 4: Create focused stories**

Add stories for:
- note with no cards
- note with cards
- note with stale cards

**Step 5: Verify UX prototype**

Run:
- `pnpm --dir frontend/apps/web build`
- `pnpm --dir frontend/apps/web build-storybook`

Expected: all prototype stories render and the app still builds.

**Step 6: Commit the note workspace prototype**

```bash
git add frontend/apps/web/src/features frontend/apps/web/src/app
git commit -m "feat: prototype section-based note workspace"
```

### Task 5: Model Card Proposal and Approval Flow

**Files:**
- Create: `frontend/apps/web/src/features/card-proposals/proposal-model.ts`
- Create: `frontend/apps/web/src/features/card-proposals/ProposalList.tsx`
- Create: `frontend/apps/web/src/features/card-proposals/ProposalList.stories.tsx`
- Test: `frontend/apps/web/src/features/card-proposals/proposal-model.test.ts`

**Step 1: Write failing tests for proposal approval rules**

Cover:
- proposal is not a real card yet
- proposal can be approved into a card
- proposal can be rejected without affecting cards
- proposal can be edited before approval

**Step 2: Run tests and confirm failure**

Run: `pnpm --dir frontend/apps/web vitest run`
Expected: missing module failures.

**Step 3: Implement proposal model**

Create the minimal types/helpers for:
- AI proposal
- manual approval
- manual rejection
- manual edit before approval

**Step 4: Build a visual proposal list**

Create a basic UI that shows proposal status and actions:
- approve
- edit
- reject

**Step 5: Re-run tests and build**

Run:
- `pnpm --dir frontend/apps/web vitest run`
- `pnpm --dir frontend/apps/web build`

Expected: tests pass and app builds.

**Step 6: Commit the proposal flow**

```bash
git add frontend/apps/web/src/features/card-proposals
git commit -m "feat: add card proposal approval flow"
```

### Task 6: Add Markdown Import/Export Boundary Contracts

**Files:**
- Create: `frontend/apps/web/src/features/io/import-markdown.ts`
- Create: `frontend/apps/web/src/features/io/export-markdown.ts`
- Create: `frontend/apps/web/src/features/io/export-cards.ts`
- Test: `frontend/apps/web/src/features/io/*.test.ts`

**Step 1: Write failing tests for import/export contracts**

Cover:
- importing markdown creates note + sections
- exporting note recreates markdown text
- exporting cards emits an open machine-readable format

**Step 2: Run tests and verify failure**

Run: `pnpm --dir frontend/apps/web vitest run`
Expected: failures because I/O modules do not exist.

**Step 3: Implement minimal pure mappers**

Implement the smallest deterministic conversion layer:
- markdown text -> note/sections
- note/sections -> markdown text
- cards -> export DTO/json

Do not overbuild a full markdown engine yet.

**Step 4: Re-run tests**

Run: `pnpm --dir frontend/apps/web vitest run`
Expected: tests pass.

**Step 5: Commit import/export contracts**

```bash
git add frontend/apps/web/src/features/io
git commit -m "feat: add markdown import and export contracts"
```

### Task 7: Prepare Sync and MCP Extension Points Without Implementing Them

**Files:**
- Create: `frontend/apps/web/src/domain/sync-change.ts`
- Create: `frontend/apps/web/src/domain/mcp.ts`
- Create: `frontend/apps/web/src/domain/ai-provider.ts`
- Test: `frontend/apps/web/src/domain/sync-change.test.ts`

**Step 1: Write failing tests for extension-point contracts**

Cover:
- sync changes are domain-level operations, not snapshots
- MCP actions create proposals or read models, not direct card scheduling
- AI providers return proposals, not production cards

**Step 2: Run tests and verify failure**

Run: `pnpm --dir frontend/apps/web vitest run`
Expected: failures.

**Step 3: Implement minimal contracts**

Create interfaces/types only for:
- sync change payload
- MCP command surface
- AI provider result shape

No real sync or MCP runtime yet.

**Step 4: Re-run tests and build**

Run:
- `pnpm --dir frontend/apps/web vitest run`
- `pnpm --dir frontend/apps/web build`

Expected: tests pass and the app still builds.

**Step 5: Commit extension points**

```bash
git add frontend/apps/web/src/domain
git commit -m "chore: add sync and mcp extension contracts"
```

### Task 8: Final Verification of the MVP Foundation Slice

**Files:**
- Modify as needed based on verification output

**Step 1: Run lint**

Run: `pnpm --dir frontend/apps/web lint`
Expected: no ESLint errors.

**Step 2: Run tests**

Run: `pnpm --dir frontend/apps/web vitest run`
Expected: all tests pass.

**Step 3: Run production build**

Run: `pnpm --dir frontend/apps/web build`
Expected: production bundle builds successfully.

**Step 4: Run Storybook build**

Run: `pnpm --dir frontend/apps/web build-storybook`
Expected: Storybook builds successfully.

**Step 5: Commit verification fixes if needed**

```bash
git add frontend/apps/web docs/plans
git commit -m "chore: finalize sharp mind mvp foundation"
```
