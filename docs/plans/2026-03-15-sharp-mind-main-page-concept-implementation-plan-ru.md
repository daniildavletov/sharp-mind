# Sharp Mind Main Page Concept Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Переделать concept-страницу Sharp Mind так, чтобы заметка и карточки жили на разных экранах, а переход в карточки происходил из секции с возвратом назад к секциям той же заметки.

**Architecture:** Реализация остается intentionally flat: один `App.tsx` управляет режимами `note`, `cards` и `review`, а `app-state.ts` содержит demo-данные и pure helper-функции для навигации между заметкой, экраном карточек и review. Вместо split view интерфейс делится на отдельные экранные состояния, что упрощает композицию и делает сценарий `section -> cards screen` основным продуктовым потоком.

**Tech Stack:** React 19, TypeScript, Vite, CSS, Vitest, ESLint.

---

### Task 1: Обновить Smoke-Тесты Под Два Основных Экрана

**Files:**
- Modify: `frontend/apps/web/src/App.test.tsx`
- Modify: `frontend/apps/web/src/App.tsx`
- Test: `frontend/apps/web/src/App.test.tsx`

**Step 1: Write the failing test**

Добавить или переписать проверки через `react-dom/server`, которые подтверждают:
- по умолчанию рендерится экран заметки без постоянной правой колонки карточек;
- секции содержат действие `Открыть карточки`;
- карточный экран имеет стрелку возврата и контекст выбранной секции.

**Step 2: Run test to verify it fails**

Run: `node ./node_modules/vitest/vitest.mjs run --project unit src/App.test.tsx`
Expected: FAIL, потому что текущая разметка все еще строится вокруг постоянной панели карточек.

**Step 3: Write minimal implementation**

Внести минимальные изменения в `App.tsx`, достаточные для прохождения smoke-проверок:
- подготовить ветвление по режимам `note` и `cards`;
- убрать зависимость от постоянной карточной колонки;
- добавить базовый переходный каркас карточного экрана.

**Step 4: Run test to verify it passes**

Run: `node ./node_modules/vitest/vitest.mjs run --project unit src/App.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/apps/web/src/App.tsx frontend/apps/web/src/App.test.tsx
git commit -m "test: revise concept page smoke tests for cards screen flow"
```

### Task 2: Перестроить App State Под Режимы `note`, `cards`, `review`

**Files:**
- Modify: `frontend/apps/web/src/app-state.ts`
- Modify: `frontend/apps/web/src/app-state.test.ts`
- Test: `frontend/apps/web/src/app-state.test.ts`

**Step 1: Write the failing test**

Добавить проверки для pure helper-функций состояния:
- переход из секции открывает `cards` mode;
- `cards` mode сохраняет `sourceSectionId`;
- стрелка назад возвращает в `note` mode с той же активной секцией;
- на карточном экране можно переключать секции текущей заметки;
- review по-прежнему открывается из карточного режима и умеет возвращать к источнику.

**Step 2: Run test to verify it fails**

Run: `node ./node_modules/vitest/vitest.mjs run --project unit src/app-state.test.ts`
Expected: FAIL, потому что state пока ориентирован на split view и не хранит отдельный cards screen flow.

**Step 3: Write minimal implementation**

Изменить `app-state.ts`:
- ввести режим `cards`;
- добавить helper-функции `openCardsForSection`, `backToNoteFromCards`, `selectCardsSection`;
- сохранить текущие demo-note, section и card структуры;
- адаптировать review helpers к новому маршруту.

**Step 4: Run test to verify it passes**

Run: `node ./node_modules/vitest/vitest.mjs run --project unit src/app-state.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/apps/web/src/app-state.ts frontend/apps/web/src/app-state.test.ts
git commit -m "feat: add cards screen navigation state"
```

### Task 3: Собрать Новый Экран Заметки Без Split View

**Files:**
- Modify: `frontend/apps/web/src/App.tsx`
- Modify: `frontend/apps/web/src/App.css`
- Modify: `frontend/apps/web/src/index.css`
- Test: `frontend/apps/web/src/App.test.tsx`

**Step 1: Write the failing test**

Уточнить проверки на `note screen`:
- экран заметки не рендерит список карточек постоянно;
- секции остаются главной частью интерфейса;
- у секции есть явное действие `Открыть карточки`;
- mixed content по `async` в C# остается на месте.

**Step 2: Run test to verify it fails**

Run: `node ./node_modules/vitest/vitest.mjs run --project unit src/App.test.tsx`
Expected: FAIL, потому что layout и текстовые ожидания еще завязаны на старый split view.

**Step 3: Write minimal implementation**

Перестроить `note screen`:
- оставить библиотеку слева;
- оставить только note workspace в основной зоне;
- упростить toolbar и секционные действия;
- убрать постоянную правую карточную колонку.

**Step 4: Run test to verify it passes**

Run: `node ./node_modules/vitest/vitest.mjs run --project unit src/App.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/apps/web/src/App.tsx frontend/apps/web/src/App.css frontend/apps/web/src/index.css frontend/apps/web/src/App.test.tsx
git commit -m "feat: simplify note screen and remove split view"
```

### Task 4: Реализовать Отдельный Экран Карточек С Возвратом Назад

**Files:**
- Modify: `frontend/apps/web/src/App.tsx`
- Modify: `frontend/apps/web/src/App.css`
- Modify: `frontend/apps/web/src/app-state.ts`
- Modify: `frontend/apps/web/src/app-state.test.ts`
- Test: `frontend/apps/web/src/app-state.test.ts`
- Test: `frontend/apps/web/src/App.test.tsx`

**Step 1: Write the failing test**

Добавить проверки, что карточный экран:
- открывается из секции;
- показывает стрелку `К секциям`;
- показывает название заметки и активной секции;
- умеет переключать section chips;
- умеет фильтровать `Все`, `Нужно проверить`, `Предложения`, `Актуальные`.

**Step 2: Run test to verify it fails**

Run:
- `node ./node_modules/vitest/vitest.mjs run --project unit src/app-state.test.ts`
- `node ./node_modules/vitest/vitest.mjs run --project unit src/App.test.tsx`
Expected:
- FAIL, потому что карточный экран пока не реализован как самостоятельный режим.

**Step 3: Write minimal implementation**

Собрать `cards screen` внутри `App.tsx`:
- header со стрелкой назад;
- summary по карточкам;
- chips секций текущей заметки;
- status filters;
- список карточек;
- действия `Принять`, `Отклонить`, `Открыть источник`, `Перейти к повторению`.

**Step 4: Run test to verify it passes**

Run:
- `node ./node_modules/vitest/vitest.mjs run --project unit src/app-state.test.ts`
- `node ./node_modules/vitest/vitest.mjs run --project unit src/App.test.tsx`
Expected:
- PASS по state и markup-тестам.

**Step 5: Commit**

```bash
git add frontend/apps/web/src/App.tsx frontend/apps/web/src/App.css frontend/apps/web/src/app-state.ts frontend/apps/web/src/app-state.test.ts frontend/apps/web/src/App.test.tsx
git commit -m "feat: add dedicated cards screen with section navigation"
```

### Task 5: Адаптировать Review И Возврат К Источнику Под Новый Flow

**Files:**
- Modify: `frontend/apps/web/src/App.tsx`
- Modify: `frontend/apps/web/src/App.css`
- Modify: `frontend/apps/web/src/app-state.ts`
- Modify: `frontend/apps/web/src/app-state.test.ts`
- Test: `frontend/apps/web/src/app-state.test.ts`

**Step 1: Write the failing test**

Добавить проверки, что:
- review открывается из карточного экрана;
- `Открыть источник` из review возвращает в заметку на нужную секцию;
- `back to note` из карточного экрана тоже сохраняет выбранную секцию.

**Step 2: Run test to verify it fails**

Run: `node ./node_modules/vitest/vitest.mjs run --project unit src/app-state.test.ts`
Expected: FAIL, потому что текущий review flow еще не учитывает cards screen как промежуточный режим.

**Step 3: Write minimal implementation**

Доработать `review` flow:
- сохранить переход из карточек в review;
- сохранить возврат к section source;
- не возвращать пользователя в старый split layout.

**Step 4: Run test to verify it passes**

Run: `node ./node_modules/vitest/vitest.mjs run --project unit src/app-state.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/apps/web/src/App.tsx frontend/apps/web/src/App.css frontend/apps/web/src/app-state.ts frontend/apps/web/src/app-state.test.ts
git commit -m "feat: adapt review flow to section cards navigation"
```

### Task 6: Довести Стили И Выполнить Полную Верификацию

**Files:**
- Modify: `frontend/apps/web/src/App.css`
- Modify: `frontend/apps/web/src/index.css`
- Modify: `frontend/apps/web/src/App.tsx`
- Modify: `frontend/apps/web/eslint.config.js`
- Modify: `frontend/apps/web/vite.config.ts`
- Test: `frontend/apps/web/src/App.test.tsx`
- Test: `frontend/apps/web/src/app-state.test.ts`

**Step 1: Refine visual design**

Довести стили под новую композицию:
- спокойный note screen;
- отдельный cards screen без перегрузки;
- consistent buttons, chips и status badges;
- аккуратная мобильная деградация;
- все строки интерфейса на русском.

**Step 2: Run targeted tests**

Run:
- `node ./node_modules/vitest/vitest.mjs run --project unit src/App.test.tsx`
- `node ./node_modules/vitest/vitest.mjs run --project unit src/app-state.test.ts`
Expected:
- PASS по smoke и state-тестам.

**Step 3: Run full verification**

Run:
- `node ./node_modules/vitest/vitest.mjs run --project unit`
- `pnpm lint`
- `pnpm build`
Expected:
- все unit-тесты проходят;
- ESLint без ошибок;
- production build проходит.

**Step 4: Commit**

```bash
git add frontend/apps/web/src/App.tsx frontend/apps/web/src/App.css frontend/apps/web/src/index.css frontend/apps/web/src/App.test.tsx frontend/apps/web/src/app-state.ts frontend/apps/web/src/app-state.test.ts frontend/apps/web/eslint.config.js frontend/apps/web/vite.config.ts
git commit -m "feat: finalize concept flow with separate cards screen"
```
