# Sharp Mind Architecture Design

## Summary

Sharp Mind is a desktop-first learning application built around a strong domain connection between notes, sections, cards, and review history. The canonical runtime model lives in a local database, not in markdown files. Markdown is used as an import/export boundary so users can bring notes in and take them back out without making markdown the source of truth during editing.

The core product principle is open-first rather than markdown-first. Users should retain ownership of their notes and cards through documented import/export and backup flows, while the application keeps its internal model reliable enough to support section-level card generation, stale detection, AI-assisted review, and later sync.

## Product Principles

- Desktop-first for MVP.
- Free mode works fully locally.
- Paid mode adds cloud sync and hosted AI.
- Notes remain free-form in meaning, but are edited through explicit visual sections.
- Cards are derived from sections and require manual approval before entering review.
- Editing notes must not create a high maintenance burden for cards.
- AI acts as an assistant, not as an autonomous editor.
- MCP is a first-class interface to the same domain logic, not a parallel implementation.

## Runtime Architecture

```mermaid
flowchart LR
    subgraph Client["Sharp Mind Client"]
        UI["UI Layer\nReact + Vite + Storybook"]
        MCP["Local MCP Server"]
        App["Application Services\nNotes / Cards / Review / AI / Import-Export"]
        DB["SQLite\nLocal Workspace or Cloud Replica"]
        Sync["Sync Client\nOutbox / Inbox / Changesets"]
        AI["AI Providers\nBYO API key or Hosted AI"]
        IO["Markdown Import / Export"]
    end

    subgraph Cloud["Paid Cloud Workspace"]
        API["Sync API"]
        SDB["Server DB\nCanonical Workspace"]
        Worker["Background Jobs\nAI / Sync / Analytics"]
    end

    UI --> App
    MCP --> App
    App --> DB
    App --> AI
    App --> IO
    Sync --> App
    Sync <--> API
    API --> SDB
    API --> Worker
```

## Storage Modes

### Free / Local Workspace

- Local SQLite is canonical.
- No server is required.
- Markdown import/export and manual backup/snapshot flows remain available.

### Paid / Cloud Workspace

- Server database is canonical.
- Client SQLite acts as a local replica/cache for offline and fast startup.
- Synchronization happens through a sync API and domain-level changesets, not by syncing database files.
- Manual backups may still exist, but they are not the main sync mechanism.

## Domain Model

```mermaid
classDiagram
    class Workspace {
      id
      mode
      name
      syncState
    }

    class Note {
      id
      workspaceId
      title
      createdAt
      updatedAt
      currentRevision
      status
    }

    class Section {
      id
      noteId
      orderIndex
      heading
      content
      revision
      staleMarkerVersion
    }

    class Card {
      id
      workspaceId
      noteId
      sourceSectionId
      front
      back
      type
      status
      sourceSnapshot
      createdAt
      updatedAt
    }

    class ReviewState {
      cardId
      dueAt
      stability
      difficulty
      lastReviewedAt
      suspended
    }

    class ReviewEvent {
      id
      cardId
      occurredAt
      rating
      durationMs
      deviceId
    }

    class AIProposal {
      id
      noteId
      sectionId
      proposedCards
      status
      modelInfo
      createdAt
    }

    class SyncChange {
      id
      workspaceId
      entityType
      entityId
      operation
      baseRevision
      payload
      createdAt
      deviceId
    }

    Workspace --> Note
    Note --> Section
    Note --> Card
    Section --> Card
    Card --> ReviewState
    Card --> ReviewEvent
    Section --> AIProposal
    Workspace --> SyncChange
```

## Note and Section Model

- A note is a top-level document.
- A note contains a flat ordered list of sections for MVP.
- Sections are first-class domain entities with stable `section_id`.
- Section heading is optional.
- A section is a semantic container, not a single bullet item.
- Inside a section, content may include mixed rich content:
  - text
  - lists
  - code
  - quotes
  - examples
- Nested sections are explicitly out of scope for MVP.

## Editor Model

- The note workspace is a visual editor, not a markdown-like text field.
- Sections are visibly separated in the UI.
- Users can explicitly add, remove, and reorder sections.
- Each section exposes actions such as:
  - generate cards
  - open related cards
  - move
  - delete
- Two UI layouts should be prototyped:
  - note with right-side cards panel
  - tabs: Note / Cards

## Cards and Review

- Cards are always created from a specific section.
- A section may generate many cards.
- A note may contain sections without cards.
- A card is not a live mirror of its source section after approval.
- AI-generated cards must always go through manual approval.
- Review happens in a dedicated screen separate from note editing.
- Review history is stored separately from note content.

## Stale Mechanics

When a source section changes:

- Existing cards are not rewritten automatically.
- Related cards receive a soft `possibly_stale` flag.
- Review is not blocked.
- The user may:
  - dismiss the stale flag
  - edit the card manually
  - request AI review
  - suspend or remove the card

This keeps note editing lightweight while preserving traceability.

## Section Split and Merge

### Merge

- Merge is an explicit action.
- One section remains primary and keeps its `section_id`.
- Cards from both sections are attached to the primary section.
- Affected cards are marked `possibly_stale`.

### Split

- Split is an explicit action.
- The original section keeps its `section_id`.
- The new lower section receives a new `section_id`.
- Existing cards initially stay with the original section.
- Affected cards are marked `possibly_stale`.
- The user may then reassign cards manually or request AI suggestions.

AI may assist, but no split/merge card reassignment is applied automatically.

## AI

- AI never writes directly into production cards.
- AI produces proposals only.
- Proposal flows include:
  - card generation from section
  - stale card review
  - revision suggestions
  - split/merge reassignment suggestions
- Users must confirm or edit proposals before they become real cards.
- Provider model:
  - BYO API key
  - hosted AI for paid users

## MCP

- MCP is a first-class interface over the same application services used by the UI.
- MCP does not bypass domain rules or write directly to the database.
- MCP should support:
  - reading workspace, notes, sections, cards
  - searching and filtering
  - creating AI proposals
  - reviewing stale cards
  - triggering import/export
  - fetching analytics and review queues
- MCP should not allow uncontrolled direct scheduling of cards without user approval in MVP.

## Import and Export

### Import

- Users can import one or more markdown files.
- Imported markdown is converted into `Note` and `Section` entities.
- After import, editing happens in Sharp Mind's internal model.

### Export

- Notes can be exported back to markdown.
- Cards can be exported to an open documented format.
- Export is part of the openness guarantee, not an afterthought.

## Sync Strategy

### Free

- No automatic cloud sync.
- Manual backup/snapshot workflows remain possible.

### Paid

- Cloud workspace with server-canonical state.
- Client keeps a local SQLite replica/cache.
- Sync uses domain-level changesets through an API.
- A single global last-write-wins policy is rejected for note/section content.
- Recommended conflict approach:
  - append-only merge for review events
  - optimistic concurrency for section edits
  - conflict copy or explicit merge fallback for concurrent content edits
  - last-write-wins only for low-value preferences

## MVP Scope Boundaries

Included:

- local workspace
- note workspace with explicit sections
- card generation by section
- manual approval flow
- possibly stale workflow
- markdown import/export
- design-ready architecture for future MCP and sync

Not included in MVP:

- live editing over external markdown vaults
- nested sections
- full collaborative concurrent editing
- fully automatic AI card updates
- database file syncing as a primary sync mechanism
