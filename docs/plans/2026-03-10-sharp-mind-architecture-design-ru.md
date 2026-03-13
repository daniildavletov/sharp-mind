# Дизайн Архитектуры Sharp Mind

## Кратко

Sharp Mind — это desktop-first приложение для обучения, построенное вокруг сильной доменной связи между заметками, секциями, карточками и историей повторений. Каноническая runtime-модель хранится в локальной базе данных, а не в markdown-файлах. Markdown используется как граница import/export, чтобы пользователь мог заносить заметки в систему и забирать их обратно, не делая markdown источником истины во время редактирования.

Ключевой принцип продукта — open-first, а не markdown-first. Пользователь должен сохранять владение своими заметками и карточками через документированные сценарии import/export и backup, а приложение должно иметь достаточно надежную внутреннюю модель, чтобы поддерживать генерацию карточек на уровне секций, stale-механику, AI-assisted review и будущую синхронизацию.

## Принципы Продукта

- Desktop-first для MVP.
- Free-режим полностью работает локально.
- Paid-режим добавляет cloud sync и hosted AI.
- Заметки остаются свободными по смыслу, но редактируются через явные визуальные секции.
- Карточки производятся из секций и требуют ручного подтверждения перед попаданием в review.
- Редактирование заметок не должно превращаться в обслуживание карточек.
- AI выступает помощником, а не автономным редактором.
- MCP — это first-class интерфейс к той же доменной логике, а не параллельная реализация.

## Runtime Архитектура

```mermaid
flowchart LR
    subgraph Client["Клиент Sharp Mind"]
        UI["UI слой\nReact + Vite + Storybook"]
        MCP["Локальный MCP Server"]
        App["Application Services\nNotes / Cards / Review / AI / Import-Export"]
        DB["SQLite\nLocal Workspace или Cloud Replica"]
        Sync["Sync Client\nOutbox / Inbox / Changesets"]
        AI["AI Providers\nBYO API key или Hosted AI"]
        IO["Markdown Import / Export"]
    end

    subgraph Cloud["Платный Cloud Workspace"]
        API["Sync API"]
        SDB["Server DB\nКанонический Workspace"]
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

## Режимы Хранения

### Free / Local Workspace

- Локальная SQLite каноническая.
- Сервер не нужен.
- Markdown import/export и ручные backup/snapshot сценарии остаются доступными.

### Paid / Cloud Workspace

- Канонической становится серверная база данных.
- Клиентская SQLite работает как локальная replica/cache для offline и быстрого старта.
- Синхронизация идет через sync API и domain-level changesets, а не через синк файлов БД.
- Ручные backup могут существовать, но не являются основным sync-механизмом.

## Доменная Модель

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

## Модель Заметок И Секций

- Note — документ верхнего уровня.
- Note содержит плоский упорядоченный список секций для MVP.
- Секции — first-class доменные сущности со стабильным `section_id`.
- Заголовок секции опциональный.
- Секция — это смысловой контейнер, а не один bullet item.
- Внутри секции может быть смешанный rich content:
  - текст
  - списки
  - код
  - цитаты
  - примеры
- Вложенные секции явно вне scope MVP.

## Модель Редактора

- Note workspace — это визуальный редактор, а не markdown-like text field.
- Секции визуально отделены друг от друга.
- Пользователь может явно добавлять, удалять и переупорядочивать секции.
- У каждой секции есть действия:
  - сгенерировать карточки
  - открыть связанные карточки
  - переместить
  - удалить
- Два UI-лейаута нужно прототипировать:
  - заметка с правой панелью карточек
  - tabs: Note / Cards

## Карточки И Review

- Карточки всегда создаются из конкретной секции.
- Одна секция может порождать много карточек.
- Заметка может содержать секции без карточек.
- После подтверждения карточка не является живым зеркалом своей секции.
- AI-generated карточки всегда проходят ручное подтверждение.
- Review происходит на отдельном экране, отдельно от редактирования заметки.
- История повторений хранится отдельно от содержимого заметки.

## Stale-Механика

Когда исходная секция меняется:

- существующие карточки не переписываются автоматически;
- связанные карточки получают мягкий флаг `possibly_stale`;
- review не блокируется;
- пользователь может:
  - снять stale-флаг;
  - поправить карточку вручную;
  - запросить AI review;
  - заморозить или удалить карточку.

Это позволяет редактировать заметки свободно, сохраняя трассировку связи с карточками.

## Split И Merge Секций

### Merge

- Merge — явное действие.
- Одна секция остается основной и сохраняет свой `section_id`.
- Карточки обеих секций привязываются к основной секции.
- Затронутые карточки получают `possibly_stale`.

### Split

- Split — явное действие.
- Исходная секция сохраняет свой `section_id`.
- Новая нижняя секция получает новый `section_id`.
- Все старые карточки изначально остаются привязаны к исходной секции.
- Затронутые карточки получают `possibly_stale`.
- Затем пользователь может перераспределить карточки вручную или запросить AI suggestions.

AI может помогать, но никакое перераспределение карточек после split/merge не применяется автоматически.

## AI

- AI никогда не пишет сразу в production-карточки.
- AI создает только предложения.
- Потоки предложений включают:
  - генерацию карточек из секции;
  - stale card review;
  - предложения по правке карточек;
  - предложения по перераспределению после split/merge.
- Пользователь обязан подтвердить или отредактировать предложения, прежде чем они станут реальными карточками.
- Модель провайдеров:
  - BYO API key
  - hosted AI для paid users

## MCP

- MCP — это first-class интерфейс поверх тех же application services, что использует UI.
- MCP не обходит domain rules и не пишет напрямую в БД.
- MCP должен поддерживать:
  - чтение workspace, notes, sections, cards;
  - поиск и фильтрацию;
  - создание AI proposals;
  - review stale-карточек;
  - запуск import/export;
  - получение аналитики и review-очередей.
- В MVP MCP не должен позволять неконтролируемо отправлять карточки в scheduling без подтверждения пользователя.

## Import И Export

### Import

- Пользователь может импортировать один или несколько markdown-файлов.
- Импортированный markdown преобразуется во внутренние `Note` и `Section`.
- После импорта редактирование продолжается уже во внутренней модели Sharp Mind.

### Export

- Заметки можно экспортировать обратно в markdown.
- Карточки можно экспортировать в открытый документированный формат.
- Export является частью гарантии открытости, а не второстепенной функцией.

## Стратегия Синхронизации

### Free

- Нет автоматической cloud sync.
- Ручные backup/snapshot сценарии остаются возможными.

### Paid

- Cloud workspace с server-canonical state.
- Клиент хранит локальную SQLite replica/cache.
- Sync идет через domain-level changesets через API.
- Единая глобальная политика last-write-wins для note/section content отвергается.
- Рекомендуемый подход к конфликтам:
  - append-only merge для review events;
  - optimistic concurrency для редактирования секций;
  - conflict copy или явный merge fallback для конкурентных правок контента;
  - last-write-wins только для low-value preferences.

## Границы MVP

Включено:

- local workspace;
- note workspace с явными секциями;
- генерация карточек по секциям;
- manual approval flow;
- stale workflow;
- markdown import/export;
- архитектурная база под будущие MCP и sync.

Не включено в MVP:

- live-редактирование внешних markdown vault;
- вложенные секции;
- полноценное collaborative concurrent editing;
- полностью автоматические AI-обновления карточек;
- синхронизация через файлы БД как основной sync-механизм.
