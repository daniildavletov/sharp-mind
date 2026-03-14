# План Реализации Concept-Клиента Sharp Mind

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Построить интерактивный frontend-only клиент внутри `frontend/apps/web`, на котором можно проверить модель `Library -> Note -> Section -> Card -> Review` без backend и локальной БД.

**Architecture:** Клиент строится как модульный UI-прототип на fake domain data. Верхнеуровневый shell управляет навигацией и layout mode, доменные типы и demo workspace живут отдельно, а экраны библиотеки, заметки, карточек и review собираются как независимые feature-модули. Все интерактивные действия работают на in-memory state и моделируют будущие продуктовые потоки без инфраструктурной сложности.

**Tech Stack:** React 19, TypeScript, Vite, Storybook, Vitest, ESLint.

---

### Task 1: Зафиксировать Prototype Domain И Demo Workspace

**Files:**
- Create: `frontend/apps/web/src/domain/workspace.ts`
- Create: `frontend/apps/web/src/domain/note.ts`
- Create: `frontend/apps/web/src/domain/section.ts`
- Create: `frontend/apps/web/src/domain/card.ts`
- Create: `frontend/apps/web/src/domain/proposal.ts`
- Create: `frontend/apps/web/src/domain/review.ts`
- Create: `frontend/apps/web/src/domain/index.ts`
- Create: `frontend/apps/web/src/demo-data/csharp-async-workspace.ts`
- Test: `frontend/apps/web/src/domain/workspace.test.ts`

**Step 1: Write the failing test**

Проверить инварианты demo-модели:
- workspace содержит папки и заметки;
- note содержит плоский упорядоченный список секций;
- карточка принадлежит одной заметке и одной секции;
- stale-флаг затрагивает только карточки измененной секции;
- proposal не считается подтвержденной карточкой.

**Step 2: Run test to verify it fails**

Run: `pnpm --dir frontend/apps/web exec vitest run src/domain/workspace.test.ts`
Expected: FAIL с ошибками из-за отсутствующих domain-модулей.

**Step 3: Write minimal implementation**

Создать минимальные типы и helpers для:
- `Workspace`
- `Folder`
- `Note`
- `Section`
- `Card`
- `Proposal`
- `ReviewItem`

Добавить demo workspace по теме `async` в C# с заметками:
- `Async and Await Basics`
- `Task vs Thread vs ThreadPool`
- `ConfigureAwait and SynchronizationContext`
- `CancellationToken and Timeouts`
- `Async Streams and IAsyncEnumerable`

**Step 4: Run test to verify it passes**

Run: `pnpm --dir frontend/apps/web exec vitest run src/domain/workspace.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/apps/web/src/domain frontend/apps/web/src/demo-data
git commit -m "feat: add concept client domain and demo workspace"
```

### Task 2: Собрать Верхнеуровневый App Shell И In-Memory Navigation

**Files:**
- Create: `frontend/apps/web/src/app/AppShell.tsx`
- Create: `frontend/apps/web/src/app/AppShell.css`
- Create: `frontend/apps/web/src/app/usePrototypeState.ts`
- Modify: `frontend/apps/web/src/App.tsx`
- Modify: `frontend/apps/web/src/App.css`
- Modify: `frontend/apps/web/src/index.css`
- Test: `frontend/apps/web/src/app/usePrototypeState.test.ts`

**Step 1: Write the failing test**

Проверить, что prototype state умеет:
- выбирать текущую заметку;
- переключать экран `library/note/review`;
- переключать layout mode `split/tabs`;
- хранить текущую секцию.

**Step 2: Run test to verify it fails**

Run: `pnpm --dir frontend/apps/web exec vitest run src/app/usePrototypeState.test.ts`
Expected: FAIL с ошибками из-за отсутствующих app-модулей.

**Step 3: Write minimal implementation**

Создать:
- `AppShell` как верхнеуровневую оболочку;
- `usePrototypeState` для локального in-memory состояния;
- базовый layout с left sidebar и main content area;
- подключение shell в `App.tsx`.

Обновить глобальные стили так, чтобы shell был desktop-first и пригоден для дальнейшей детализации.

**Step 4: Run test to verify it passes**

Run: `pnpm --dir frontend/apps/web exec vitest run src/app/usePrototypeState.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/apps/web/src/app frontend/apps/web/src/App.tsx frontend/apps/web/src/App.css frontend/apps/web/src/index.css
git commit -m "feat: add concept client shell and navigation state"
```

### Task 3: Реализовать Library Pane И Навигацию По Заметкам

**Files:**
- Create: `frontend/apps/web/src/features/library/LibraryPane.tsx`
- Create: `frontend/apps/web/src/features/library/LibraryPane.css`
- Create: `frontend/apps/web/src/features/library/LibraryPane.stories.tsx`
- Modify: `frontend/apps/web/src/app/AppShell.tsx`
- Test: `frontend/apps/web/src/features/library/library-pane.test.ts`

**Step 1: Write the failing test**

Проверить, что библиотека:
- рендерит папки и заметки из demo workspace;
- позволяет выбрать заметку;
- визуально отмечает активную заметку.

**Step 2: Run test to verify it fails**

Run: `pnpm --dir frontend/apps/web exec vitest run src/features/library/library-pane.test.ts`
Expected: FAIL

**Step 3: Write minimal implementation**

Собрать sidebar-библиотеку:
- папки верхнего уровня;
- заметки внутри папок;
- кликабельный выбор заметки;
- счетчики или краткие статусы заметок при необходимости.

Подключить `LibraryPane` в `AppShell`.

**Step 4: Run test to verify it passes**

Run: `pnpm --dir frontend/apps/web exec vitest run src/features/library/library-pane.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/apps/web/src/features/library frontend/apps/web/src/app/AppShell.tsx
git commit -m "feat: add concept client library navigation"
```

### Task 4: Реализовать Note Workspace С Явными Секциями

**Files:**
- Create: `frontend/apps/web/src/features/note-workspace/NoteWorkspace.tsx`
- Create: `frontend/apps/web/src/features/note-workspace/SectionCard.tsx`
- Create: `frontend/apps/web/src/features/note-workspace/NoteWorkspace.css`
- Create: `frontend/apps/web/src/features/note-workspace/NoteWorkspace.stories.tsx`
- Modify: `frontend/apps/web/src/app/AppShell.tsx`
- Test: `frontend/apps/web/src/features/note-workspace/note-workspace.test.ts`

**Step 1: Write the failing test**

Проверить, что workspace:
- рендерит плоский список секций;
- поддерживает секцию без заголовка;
- позволяет выбрать активную секцию;
- показывает mixed content section, включая текст и кодовый пример.

**Step 2: Run test to verify it fails**

Run: `pnpm --dir frontend/apps/web exec vitest run src/features/note-workspace/note-workspace.test.ts`
Expected: FAIL

**Step 3: Write minimal implementation**

Собрать `NoteWorkspace`:
- заголовок заметки;
- список секций;
- визуально отделенные section cards;
- действия секции: `Open cards`, `Mark changed`, `Open proposals`;
- affordance `Add section` как прототипный UI-элемент без реального редактора.

**Step 4: Run test to verify it passes**

Run: `pnpm --dir frontend/apps/web exec vitest run src/features/note-workspace/note-workspace.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/apps/web/src/features/note-workspace frontend/apps/web/src/app/AppShell.tsx
git commit -m "feat: add section-based note workspace"
```

### Task 5: Реализовать Cards Context В Split И Tabs Режимах

**Files:**
- Create: `frontend/apps/web/src/features/cards/CardsPanel.tsx`
- Create: `frontend/apps/web/src/features/cards/CardsTabView.tsx`
- Create: `frontend/apps/web/src/features/cards/CardItem.tsx`
- Create: `frontend/apps/web/src/features/cards/Cards.css`
- Create: `frontend/apps/web/src/features/cards/Cards.stories.tsx`
- Modify: `frontend/apps/web/src/app/AppShell.tsx`
- Test: `frontend/apps/web/src/features/cards/cards-context.test.ts`

**Step 1: Write the failing test**

Проверить, что cards context:
- показывает только карточки текущей заметки;
- группирует карточки по source section;
- показывает `possibly_stale`;
- меняет presentation при переключении `split/tabs`.

**Step 2: Run test to verify it fails**

Run: `pnpm --dir frontend/apps/web exec vitest run src/features/cards/cards-context.test.ts`
Expected: FAIL

**Step 3: Write minimal implementation**

Собрать:
- правую панель карточек для split mode;
- tab-based cards view для tabs mode;
- card item с source section label и stale badge;
- переключатель layout mode в shell.

**Step 4: Run test to verify it passes**

Run: `pnpm --dir frontend/apps/web exec vitest run src/features/cards/cards-context.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/apps/web/src/features/cards frontend/apps/web/src/app/AppShell.tsx
git commit -m "feat: add note cards context layouts"
```

### Task 6: Смоделировать Proposal И Stale Flow

**Files:**
- Create: `frontend/apps/web/src/features/proposals/ProposalPanel.tsx`
- Create: `frontend/apps/web/src/features/proposals/ProposalPanel.css`
- Create: `frontend/apps/web/src/features/proposals/ProposalPanel.stories.tsx`
- Modify: `frontend/apps/web/src/app/usePrototypeState.ts`
- Modify: `frontend/apps/web/src/features/note-workspace/NoteWorkspace.tsx`
- Modify: `frontend/apps/web/src/features/cards/CardItem.tsx`
- Test: `frontend/apps/web/src/features/proposals/proposal-flow.test.ts`

**Step 1: Write the failing test**

Проверить, что prototype state умеет:
- помечать секцию измененной;
- выставлять `possibly_stale` только связанным карточкам;
- открывать proposals для секции;
- approve/reject proposal локально в demo-state.

**Step 2: Run test to verify it fails**

Run: `pnpm --dir frontend/apps/web exec vitest run src/features/proposals/proposal-flow.test.ts`
Expected: FAIL

**Step 3: Write minimal implementation**

Добавить:
- proposal panel;
- действия `Approve`, `Reject`, `Keep current`;
- stale marker в карточках;
- section action `Mark changed`, который локально инициирует stale flow.

**Step 4: Run test to verify it passes**

Run: `pnpm --dir frontend/apps/web exec vitest run src/features/proposals/proposal-flow.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/apps/web/src/features/proposals frontend/apps/web/src/app/usePrototypeState.ts frontend/apps/web/src/features/note-workspace/NoteWorkspace.tsx frontend/apps/web/src/features/cards/CardItem.tsx
git commit -m "feat: add stale and proposal prototype flow"
```

### Task 7: Добавить Минимальный Review Screen И Возврат К Источнику

**Files:**
- Create: `frontend/apps/web/src/features/review/ReviewScreen.tsx`
- Create: `frontend/apps/web/src/features/review/ReviewScreen.css`
- Create: `frontend/apps/web/src/features/review/ReviewScreen.stories.tsx`
- Modify: `frontend/apps/web/src/app/AppShell.tsx`
- Modify: `frontend/apps/web/src/app/usePrototypeState.ts`
- Test: `frontend/apps/web/src/features/review/review-screen.test.ts`

**Step 1: Write the failing test**

Проверить, что review screen:
- открывается как отдельный режим;
- показывает demo-card queue;
- позволяет перейти к source note и source section.

**Step 2: Run test to verify it fails**

Run: `pnpm --dir frontend/apps/web exec vitest run src/features/review/review-screen.test.ts`
Expected: FAIL

**Step 3: Write minimal implementation**

Собрать минимальный review screen:
- front/back card presentation;
- next card action;
- note/source metadata;
- action `Open source note`.

Подключить review route/state в `AppShell`.

**Step 4: Run test to verify it passes**

Run: `pnpm --dir frontend/apps/web exec vitest run src/features/review/review-screen.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/apps/web/src/features/review frontend/apps/web/src/app/AppShell.tsx frontend/apps/web/src/app/usePrototypeState.ts
git commit -m "feat: add concept review screen"
```

### Task 8: Довести Storybook И Выполнить Общую Верификацию

**Files:**
- Modify: `frontend/apps/web/src/App.stories.tsx`
- Modify: `frontend/apps/web/.storybook/preview.ts`
- Test: `frontend/apps/web/src/features/**/*.stories.tsx`

**Step 1: Add final stories**

Убедиться, что есть отдельные stories для:
- library;
- note workspace;
- cards split view;
- cards tabs view;
- stale/proposals;
- review screen.

**Step 2: Run verification**

Run:
- `pnpm --dir frontend/apps/web exec vitest run`
- `pnpm --dir frontend/apps/web lint`
- `pnpm --dir frontend/apps/web build`
- `pnpm --dir frontend/apps/web build-storybook`

Expected:
- тесты проходят;
- ESLint без ошибок;
- Vite build проходит;
- Storybook build проходит.

**Step 3: Commit**

```bash
git add frontend/apps/web/src frontend/apps/web/.storybook/preview.ts
git commit -m "feat: finalize sharp mind concept client"
```
