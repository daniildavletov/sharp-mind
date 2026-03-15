# Sharp Mind Main Page Concept Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Собрать интерактивную HTML/CSS-концепцию главной страницы Sharp Mind с `split view` по умолчанию, русским UI и demo-контентом по `async` в C#.

**Architecture:** Реализация остается intentionally flat: один основной `App.tsx` управляет состоянием текущей заметки, активной секции, фильтра карточек и режима review. Разметка собирается из 1-2 крупных HTML-блоков без компонентного дробления, а интерактивность держится на локальных React state и небольших pure helper-функциях, которые удобно тестировать.

**Tech Stack:** React 19, TypeScript, Vite, CSS, Vitest, ESLint.

---

### Task 1: Подготовить Тесты Для Demo-State И Рендеринга

**Files:**
- Create: `frontend/apps/web/src/App.test.tsx`
- Modify: `frontend/apps/web/src/App.tsx`
- Test: `frontend/apps/web/src/App.test.tsx`

**Step 1: Write the failing test**

Описать smoke-проверки через `react-dom/server`, которые подтверждают:
- на стартовом экране есть русские заголовки интерфейса;
- по умолчанию видна заметка по теме `async` в C#;
- в разметке присутствуют секции, карточки и кнопка перехода в review.

**Step 2: Run test to verify it fails**

Run: `pnpm --dir frontend/apps/web exec vitest run src/App.test.tsx`
Expected: FAIL, потому что текущий `App.tsx` содержит только hero-заглушку.

**Step 3: Write minimal implementation**

Подготовить минимальный каркас `App.tsx`, достаточный только для прохождения smoke-теста:
- временный источник demo-данных;
- базовую разметку трех колонок;
- русские заголовки главных зон.

**Step 4: Run test to verify it passes**

Run: `pnpm --dir frontend/apps/web exec vitest run src/App.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/apps/web/src/App.tsx frontend/apps/web/src/App.test.tsx
git commit -m "test: scaffold sharp mind concept page"
```

### Task 2: Собрать Split View Главной Страницы

**Files:**
- Modify: `frontend/apps/web/src/App.tsx`
- Modify: `frontend/apps/web/src/App.css`
- Modify: `frontend/apps/web/src/index.css`
- Test: `frontend/apps/web/src/App.test.tsx`

**Step 1: Write the failing test**

Добавить проверки, что:
- отображается левая библиотека заметок;
- центральная колонка рендерит несколько секций по теме `async`;
- правая колонка показывает карточки текущей заметки;
- карточки сгруппированы по секциям.

**Step 2: Run test to verify it fails**

Run: `pnpm --dir frontend/apps/web exec vitest run src/App.test.tsx`
Expected: FAIL, потому что группировка и полная разметка еще не реализованы.

**Step 3: Write minimal implementation**

Дописать основной `split view`:
- библиотека с 4-5 заметками;
- note workspace с mixed content;
- cards context rail;
- fixed summary и фильтры в верхней части карточной панели.

**Step 4: Run test to verify it passes**

Run: `pnpm --dir frontend/apps/web exec vitest run src/App.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/apps/web/src/App.tsx frontend/apps/web/src/App.css frontend/apps/web/src/index.css frontend/apps/web/src/App.test.tsx
git commit -m "feat: build sharp mind split view layout"
```

### Task 3: Добавить Интерактивность Секций И Карточек

**Files:**
- Create: `frontend/apps/web/src/app-state.ts`
- Create: `frontend/apps/web/src/app-state.test.ts`
- Modify: `frontend/apps/web/src/App.tsx`
- Modify: `frontend/apps/web/src/App.css`
- Test: `frontend/apps/web/src/app-state.test.ts`

**Step 1: Write the failing test**

Создать тесты для pure helper-функций состояния:
- выбор заметки меняет текущую заметку;
- выбор секции включает фильтр карточек по активной секции;
- пометка секции измененной переводит связанные карточки в `Нужно проверить`;
- approve/reject proposal меняют локальный статус.

**Step 2: Run test to verify it fails**

Run: `pnpm --dir frontend/apps/web exec vitest run src/app-state.test.ts`
Expected: FAIL из-за отсутствующих helper-функций состояния.

**Step 3: Write minimal implementation**

Реализовать в `app-state.ts` чистые функции и подключить их в `App.tsx`:
- `selectNote`
- `selectSection`
- `markSectionChanged`
- `setProposalDecision`
- helper для фильтрации карточек

Одновременно сделать кнопки и секции визуально интерактивными.

**Step 4: Run test to verify it passes**

Run: `pnpm --dir frontend/apps/web exec vitest run src/app-state.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/apps/web/src/app-state.ts frontend/apps/web/src/app-state.test.ts frontend/apps/web/src/App.tsx frontend/apps/web/src/App.css
git commit -m "feat: add concept page section and card interactions"
```

### Task 4: Добавить Отдельный Review Режим

**Files:**
- Modify: `frontend/apps/web/src/App.tsx`
- Modify: `frontend/apps/web/src/App.css`
- Modify: `frontend/apps/web/src/app-state.ts`
- Modify: `frontend/apps/web/src/app-state.test.ts`
- Test: `frontend/apps/web/src/app-state.test.ts`

**Step 1: Write the failing test**

Добавить проверки, что state:
- умеет переключаться в режим `review`;
- знает текущую review-card;
- умеет возвращать пользователя к заметке-источнику и секции-источнику.

**Step 2: Run test to verify it fails**

Run: `pnpm --dir frontend/apps/web exec vitest run src/app-state.test.ts`
Expected: FAIL, потому что review-state еще не реализован.

**Step 3: Write minimal implementation**

Добавить отдельную ветку разметки для review:
- одна карточка в центре;
- кнопки оценки как UI affordance;
- источник карточки;
- действие `Открыть источник`.

**Step 4: Run test to verify it passes**

Run: `pnpm --dir frontend/apps/web exec vitest run src/app-state.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/apps/web/src/App.tsx frontend/apps/web/src/App.css frontend/apps/web/src/app-state.ts frontend/apps/web/src/app-state.test.ts
git commit -m "feat: add concept review mode"
```

### Task 5: Довести Визуальный Дизайн И Проверить Сборку

**Files:**
- Modify: `frontend/apps/web/src/App.css`
- Modify: `frontend/apps/web/src/index.css`
- Modify: `frontend/apps/web/src/App.tsx`
- Test: `frontend/apps/web/src/App.test.tsx`
- Test: `frontend/apps/web/src/app-state.test.ts`

**Step 1: Refine visual design**

Довести финальные стили:
- теплая светлая палитра;
- выразительная, но спокойная типографика;
- состояния секций, stale и proposal;
- desktop-first layout с аккуратной мобильной деградацией.

**Step 2: Run targeted tests**

Run:
- `pnpm --dir frontend/apps/web exec vitest run src/App.test.tsx`
- `pnpm --dir frontend/apps/web exec vitest run src/app-state.test.ts`

Expected:
- PASS по smoke и state-тестам.

**Step 3: Run full verification**

Run:
- `pnpm --dir frontend/apps/web lint`
- `pnpm --dir frontend/apps/web build`

Expected:
- ESLint без ошибок;
- production build проходит.

**Step 4: Commit**

```bash
git add frontend/apps/web/src/App.tsx frontend/apps/web/src/App.css frontend/apps/web/src/index.css frontend/apps/web/src/App.test.tsx frontend/apps/web/src/app-state.ts frontend/apps/web/src/app-state.test.ts
git commit -m "feat: finalize sharp mind main page concept"
```
