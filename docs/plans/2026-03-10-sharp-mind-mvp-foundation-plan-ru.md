# План Реализации Базы MVP Sharp Mind

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Цель:** Построить первый исполнимый вертикальный срез Sharp Mind вокруг локального workspace, редактирования заметок по секциям, карточек, привязанных к секциям, и архитектурной базы под stale-механику, import/export, AI proposals и будущий sync.

**Архитектура:** На этом этапе приложение остается desktop-first и local-first. Сначала нужно реализовать четкий доменный каркас внутри frontend-приложения: заметки состоят из явных секций, карточки принадлежат секциям, а создание карточек происходит через draft proposals с ручным подтверждением. Cloud sync и desktop shell пока откладываются, но кодовая структура должна позволять добавить локальную SQLite, MCP и sync changesets без переписывания модели.

**Техстек:** React, TypeScript, Vite, Storybook, SQLite-ready domain modeling, markdown import/export boundaries, Vitest, ESLint.

---

### Task 2: Перестроить Frontend Вокруг Product Shell

**Files:**
- Modify: `frontend/apps/web/src/App.tsx`
- Modify: `frontend/apps/web/src/App.css`
- Modify: `frontend/apps/web/src/index.css`
- Modify: `frontend/apps/web/src/App.stories.tsx`
- Create: `frontend/apps/web/src/app/AppShell.tsx`
- Create: `frontend/apps/web/src/app/AppShell.css`
- Create: `frontend/apps/web/src/app/model.ts`
- Test: `frontend/apps/web/src/App.stories.tsx`

**Step 1: Сделать маленькую fake domain model для первого UI slice**

Создать `frontend/apps/web/src/app/model.ts` с типизированными demo-данными:
- одна заметка;
- несколько секций;
- несколько карточек, привязанных к секциям;
- как минимум одна карточка со статусом `possibly_stale`.

**Step 2: Собрать компонент app shell**

Создать `frontend/apps/web/src/app/AppShell.tsx` с desktop-first layout:
- библиотека заметок слева;
- note workspace в центре;
- либо правая панель карточек, либо tabs-based scaffold для эксперимента note/cards.

**Step 3: Оформить shell стилями**

Создать `frontend/apps/web/src/app/AppShell.css`, чтобы интерфейс отражал:
- секционное редактирование заметок;
- карточки только текущей заметки;
- видимые границы секций;
- статус `possibly_stale`.

**Step 4: Заменить placeholder app entry**

Обновить `frontend/apps/web/src/App.tsx`, чтобы он рендерил `AppShell`.

**Step 5: Упростить и согласовать глобальные стили**

Обновить `frontend/apps/web/src/App.css` и `frontend/apps/web/src/index.css`, чтобы они поддерживали новый shell и не тащили старые placeholder-допущения.

**Step 6: Обновить Storybook**

Изменить `frontend/apps/web/src/App.stories.tsx`, чтобы Storybook рендерил тот же app shell и стал живым UI-прототипом для дизайн-экспериментов.

**Step 7: Проверить визуальный shell**

Run:
- `pnpm --dir frontend/apps/web build`
- `pnpm --dir frontend/apps/web build-storybook`

Expected:
- приложение собирается;
- Storybook собирается;
- нет unresolved imports и CSS-регрессий.

**Step 8: Закоммитить app shell**

```bash
git add frontend/apps/web/src
git commit -m "feat: add sharp mind mvp shell"
```

### Task 3: Ввести Явные Доменные Границы Во Frontend

**Files:**
- Create: `frontend/apps/web/src/domain/workspace.ts`
- Create: `frontend/apps/web/src/domain/note.ts`
- Create: `frontend/apps/web/src/domain/section.ts`
- Create: `frontend/apps/web/src/domain/card.ts`
- Create: `frontend/apps/web/src/domain/review.ts`
- Create: `frontend/apps/web/src/domain/ai-proposal.ts`
- Create: `frontend/apps/web/src/domain/index.ts`
- Test: `frontend/apps/web/src/domain/*.test.ts`

**Step 1: Написать failing tests на первые доменные инварианты**

Проверить, что:
- note содержит только плоский упорядоченный список секций;
- карточка принадлежит одной заметке и одной секции;
- heading секции опциональный;
- stale-marking затрагивает только карточки измененной секции.

**Step 2: Запустить тесты и убедиться, что они падают**

Run: `pnpm --dir frontend/apps/web vitest run`
Expected: ошибки из-за отсутствующих domain-модулей.

**Step 3: Реализовать минимальные domain types и helpers**

Создать доменные модули с явными интерфейсами/типами и небольшими pure functions для:
- создания секций;
- привязки карточек к секциям;
- выставления stale-статуса карточкам секции.

**Step 4: Перезапустить тесты**

Run: `pnpm --dir frontend/apps/web vitest run`
Expected: тесты проходят.

**Step 5: Закоммитить доменный каркас**

```bash
git add frontend/apps/web/src/domain
git commit -m "feat: add sharp mind domain model"
```

### Task 4: Прототипировать UX Секций И Карточек По Секциям

**Files:**
- Create: `frontend/apps/web/src/features/note-workspace/NoteWorkspace.tsx`
- Create: `frontend/apps/web/src/features/note-workspace/SectionCard.tsx`
- Create: `frontend/apps/web/src/features/note-workspace/CardsPanel.tsx`
- Create: `frontend/apps/web/src/features/note-workspace/NoteWorkspace.css`
- Modify: `frontend/apps/web/src/app/AppShell.tsx`
- Test: `frontend/apps/web/src/features/note-workspace/*.stories.tsx`

**Step 1: Собрать визуальный список секций**

Реализовать note workspace, который рендерит:
- плоский упорядоченный список секций;
- optional heading;
- rich-body placeholder area;
- affordance для добавления секции.

**Step 2: Собрать cards panel для текущей заметки**

Рендерить только карточки текущей заметки, сгруппированные по source section.

**Step 3: Показать stale state в контексте заметки**

Карточки, связанные со stale-секциями, должны явно показывать `possibly_stale`.

**Step 4: Создать focused stories**

Добавить истории для:
- note без карточек;
- note с карточками;
- note со stale-карточками.

**Step 5: Проверить UX-прототип**

Run:
- `pnpm --dir frontend/apps/web build`
- `pnpm --dir frontend/apps/web build-storybook`

Expected: все prototype stories рендерятся, приложение по-прежнему собирается.

**Step 6: Закоммитить прототип note workspace**

```bash
git add frontend/apps/web/src/features frontend/apps/web/src/app
git commit -m "feat: prototype section-based note workspace"
```

### Task 5: Смоделировать Proposal И Approval Flow Для Карточек

**Files:**
- Create: `frontend/apps/web/src/features/card-proposals/proposal-model.ts`
- Create: `frontend/apps/web/src/features/card-proposals/ProposalList.tsx`
- Create: `frontend/apps/web/src/features/card-proposals/ProposalList.stories.tsx`
- Test: `frontend/apps/web/src/features/card-proposals/proposal-model.test.ts`

**Step 1: Написать failing tests для правил approval flow**

Проверить:
- proposal еще не является реальной карточкой;
- proposal можно approve в карточку;
- proposal можно reject без влияния на реальные карточки;
- proposal можно отредактировать до approval.

**Step 2: Запустить тесты и подтвердить падение**

Run: `pnpm --dir frontend/apps/web vitest run`
Expected: ошибки из-за отсутствующих модулей.

**Step 3: Реализовать proposal model**

Создать минимальные типы/helpers для:
- AI proposal;
- manual approval;
- manual rejection;
- manual edit before approval.

**Step 4: Собрать visual proposal list**

Сделать базовый UI со статусами и действиями:
- approve;
- edit;
- reject.

**Step 5: Перезапустить тесты и build**

Run:
- `pnpm --dir frontend/apps/web vitest run`
- `pnpm --dir frontend/apps/web build`

Expected: тесты проходят, приложение собирается.

**Step 6: Закоммитить proposal flow**

```bash
git add frontend/apps/web/src/features/card-proposals
git commit -m "feat: add card proposal approval flow"
```

### Task 6: Добавить Boundary Contracts Для Markdown Import/Export

**Files:**
- Create: `frontend/apps/web/src/features/io/import-markdown.ts`
- Create: `frontend/apps/web/src/features/io/export-markdown.ts`
- Create: `frontend/apps/web/src/features/io/export-cards.ts`
- Test: `frontend/apps/web/src/features/io/*.test.ts`

**Step 1: Написать failing tests для import/export contracts**

Проверить:
- импорт markdown создает note + sections;
- export заметки восстанавливает markdown text;
- export карточек отдает открытый machine-readable format.

**Step 2: Запустить тесты и подтвердить падение**

Run: `pnpm --dir frontend/apps/web vitest run`
Expected: ошибки из-за отсутствующих I/O modules.

**Step 3: Реализовать минимальные pure mappers**

Сделать минимальный deterministic conversion layer:
- markdown text -> note/sections;
- note/sections -> markdown text;
- cards -> export DTO/json.

Не строить на этом этапе полноценный markdown engine.

**Step 4: Перезапустить тесты**

Run: `pnpm --dir frontend/apps/web vitest run`
Expected: тесты проходят.

**Step 5: Закоммитить import/export contracts**

```bash
git add frontend/apps/web/src/features/io
git commit -m "feat: add markdown import and export contracts"
```

### Task 7: Подготовить Точки Расширения Под Sync И MCP Без Реализации Runtime

**Files:**
- Create: `frontend/apps/web/src/domain/sync-change.ts`
- Create: `frontend/apps/web/src/domain/mcp.ts`
- Create: `frontend/apps/web/src/domain/ai-provider.ts`
- Test: `frontend/apps/web/src/domain/sync-change.test.ts`

**Step 1: Написать failing tests на extension-point contracts**

Проверить:
- sync changes — это domain-level operations, а не snapshots;
- MCP actions создают proposals или read models, а не напрямую scheduling карточек;
- AI providers возвращают proposals, а не production cards.

**Step 2: Запустить тесты и подтвердить падение**

Run: `pnpm --dir frontend/apps/web vitest run`
Expected: ошибки.

**Step 3: Реализовать минимальные контракты**

Создать только interfaces/types для:
- sync change payload;
- MCP command surface;
- AI provider result shape.

Без реального sync или MCP runtime на этом этапе.

**Step 4: Перезапустить тесты и build**

Run:
- `pnpm --dir frontend/apps/web vitest run`
- `pnpm --dir frontend/apps/web build`

Expected: тесты проходят, приложение продолжает собираться.

**Step 5: Закоммитить extension points**

```bash
git add frontend/apps/web/src/domain
git commit -m "chore: add sync and mcp extension contracts"
```

### Task 8: Финальная Проверка Базового MVP Slice

**Files:**
- Modify as needed based on verification output

**Step 1: Запустить lint**

Run: `pnpm --dir frontend/apps/web lint`
Expected: нет ESLint errors.

**Step 2: Запустить тесты**

Run: `pnpm --dir frontend/apps/web vitest run`
Expected: все тесты проходят.

**Step 3: Запустить production build**

Run: `pnpm --dir frontend/apps/web build`
Expected: production bundle собирается успешно.

**Step 4: Запустить Storybook build**

Run: `pnpm --dir frontend/apps/web build-storybook`
Expected: Storybook собирается успешно.

**Step 5: Закоммитить verification fixes при необходимости**

```bash
git add frontend/apps/web docs/plans
git commit -m "chore: finalize sharp mind mvp foundation"
```
