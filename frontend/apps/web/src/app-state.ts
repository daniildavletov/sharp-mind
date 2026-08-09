export type SectionTone = 'default' | 'changed' | 'proposal'
export type CardStatus = 'current' | 'stale' | 'proposal'
export type ProposalDecision = 'accepted' | 'rejected' | null
export type CardFilter = 'all' | 'current' | 'stale' | 'proposal'
export type AppMode = 'note' | 'cards' | 'review'
export type CardsSectionId = string | 'all-sections'
export type ReviewScore = 'hard' | 'normal' | 'easy'

export interface BulletGroup {
    label: string
    items: string[]
}

export interface Section {
    id: string
    eyebrow: string
    title: string | null
    summary: string
    callout?: string
    bulletGroups?: BulletGroup[]
    orderedItems?: string[]
    code?: string
    tone: SectionTone
}

export interface Card {
    id: string
    sectionId: string
    title: string
    body: string
    status: CardStatus
    proposalDecision: ProposalDecision
}

export interface Folder {
    id: string
    name: string
}

export interface Note {
    id: string
    title: string
    folderId: string
    sections: Section[]
    cards: Card[]
}

export interface AppState {
    folders: Folder[]
    notes: Note[]
    activeNoteId: string
    activeSectionId: string
    expandedFolderId: string
    cardsSectionId: CardsSectionId
    cardFilter: CardFilter
    mode: AppMode
    reviewIndex: number
    reviewCardIds: string[]
    reviewAnswerVisible: boolean
    reviewScore: ReviewScore | null
}

const demoFolders: Folder[] = [
    { id: 'model-execution', name: 'Модель выполнения' },
    { id: 'context-runtime', name: 'Контекст и среда' },
    { id: 'reliability', name: 'Надежность и отмена' },
    { id: 'data-streams', name: 'Потоки данных' },
]

const demoNotes: Note[] = [
    {
        id: 'async-await-basics',
        title: 'База async/await',
        folderId: 'model-execution',
        sections: [
            {
                id: 'await-basics',
                eyebrow: 'Секция 1',
                title: 'Что на самом деле делает await',
                summary:
                    'await не делает код параллельным автоматически. Он делит метод на части и возвращает управление до завершения ожидаемой операции.',
                tone: 'default',
            },
            {
                id: 'async-void',
                eyebrow: 'Секция 2',
                title: 'Почему async void особый случай',
                summary:
                    'Исключения из async void сложнее перехватывать, поэтому обычные async-методы лучше возвращают Task.',
                tone: 'proposal',
            },
        ],
        cards: [
            {
                id: 'await-basics-card',
                sectionId: 'await-basics',
                title: 'Что происходит при await',
                body: 'Метод приостанавливается, а продолжение выполняется после завершения операции.',
                status: 'current',
                proposalDecision: null,
            },
            {
                id: 'async-void-card',
                sectionId: 'async-void',
                title: 'Почему async void опасен',
                body: 'Такой метод трудно композиционировать и контролировать через Task.',
                status: 'proposal',
                proposalDecision: null,
            },
        ],
    },
    {
        id: 'task-vs-thread-threadpool',
        title: 'Task, Thread и ThreadPool',
        folderId: 'model-execution',
        sections: [
            {
                id: 'thread-vs-task',
                eyebrow: 'Активная секция',
                title: 'Где заканчивается поток и начинается задача',
                summary:
                    'Поток ОС выполняет инструкции, а Task в C# описывает единицу асинхронной работы. async/await не создает новый поток сам по себе, а управляет продолжением метода.',
                callout:
                    'Полезная проверка: если убрать await, операция не станет синхронной, но код вокруг нее начнет вести себя иначе.',
                tone: 'default',
            },
            {
                id: 'io-vs-cpu',
                eyebrow: 'Секция 2',
                title: 'I/O-bound и CPU-bound',
                summary:
                    'Для проектирования карточек полезно разделять природу ожидания и природу вычисления. Это помогает не смешивать сеть, файлы и реальную загрузку CPU.',
                bulletGroups: [
                    {
                        label: 'I/O-bound',
                        items: [
                            'Запросы к базе, HTTP, чтение файлов, ожидание сокета.',
                            'Поток в это время не должен тратить кванты на пустое ожидание.',
                        ],
                    },
                    {
                        label: 'CPU-bound',
                        items: [
                            'Парсинг, агрегации, вычислительные циклы, сериализация.',
                            'Здесь полезнее думать про распараллеливание и ограничение нагрузки.',
                        ],
                    },
                ],
                tone: 'proposal',
            },
            {
                id: 'pitfalls',
                eyebrow: 'Секция 3',
                title: 'Типичные ошибки и ловушки',
                summary:
                    'Именно здесь механизм устаревания особенно полезен: формулировки карточек быстро устаревают, если в заметке меняется объяснение практических ошибок.',
                orderedItems: [
                    'Использование async void вне обработчиков событий.',
                    'Блокировка через .Result или .Wait().',
                    'Потеря CancellationToken на одном из слоев вызова.',
                ],
                tone: 'changed',
            },
            {
                id: 'code-example',
                eyebrow: 'Секция без заголовка',
                title: null,
                summary:
                    'Ниже хороший пример короткой секции без заголовка: только комментарий и код, который легко превратить в карточки на понимание последовательности await.',
                code: `var fetchUsersTask = client.GetUsersAsync(token);
var fetchOrdersTask = client.GetOrdersAsync(token);

await Task.WhenAll(fetchUsersTask, fetchOrdersTask);

var users = await fetchUsersTask;
var orders = await fetchOrdersTask;`,
                tone: 'default',
            },
        ],
        cards: [
            {
                id: 'await-meaning',
                sectionId: 'thread-vs-task',
                title: 'Что делает await',
                body: 'Освобождает вызывающий поток до завершения операции и возобновляет метод позже.',
                status: 'current',
                proposalDecision: null,
            },
            {
                id: 'task-vs-thread',
                sectionId: 'thread-vs-task',
                title: 'Чем Task отличается от Thread',
                body: 'Task описывает работу, а Thread описывает конкретный исполнитель ОС.',
                status: 'current',
                proposalDecision: null,
            },
            {
                id: 'io-definition',
                sectionId: 'io-vs-cpu',
                title: 'Как отличить I/O-bound задачу',
                body: 'Внешний ресурс медленный, а процессор в основном ждет завершения операции.',
                status: 'proposal',
                proposalDecision: null,
            },
            {
                id: 'stale-pitfall',
                sectionId: 'pitfalls',
                title: 'Почему .Result опасен',
                body: 'Он может блокировать поток и ломать ожидаемую асинхронную модель выполнения.',
                status: 'stale',
                proposalDecision: null,
            },
            {
                id: 'when-all-order',
                sectionId: 'code-example',
                title: 'Зачем нужен Task.WhenAll',
                body: 'Он позволяет дождаться завершения нескольких уже запущенных операций и затем читать результаты.',
                status: 'stale',
                proposalDecision: null,
            },
        ],
    },
    {
        id: 'configure-await-sync-context',
        title: 'ConfigureAwait и SynchronizationContext',
        folderId: 'context-runtime',
        sections: [
            {
                id: 'configure-await-core',
                eyebrow: 'Секция 1',
                title: 'Когда нужен ConfigureAwait(false)',
                summary:
                    'Он полезен в библиотечном коде, где не требуется возврат в исходный контекст выполнения.',
                tone: 'default',
            },
            {
                id: 'aspnet-core',
                eyebrow: 'Секция 2',
                title: 'Почему ASP.NET Core отличается',
                summary:
                    'В ASP.NET Core нет классического SynchronizationContext как в старых UI-приложениях.',
                tone: 'default',
            },
        ],
        cards: [
            {
                id: 'configure-await-card',
                sectionId: 'configure-await-core',
                title: 'Где уместен ConfigureAwait(false)',
                body: 'Там, где продолжению не нужен исходный UI- или request-контекст.',
                status: 'current',
                proposalDecision: null,
            },
        ],
    },
    {
        id: 'cancellation-token-timeouts',
        title: 'CancellationToken и таймауты',
        folderId: 'reliability',
        sections: [
            {
                id: 'propagate-token',
                eyebrow: 'Секция 1',
                title: 'Протягивай токен до самого края',
                summary:
                    'Если токен не передается в нижележащий слой, отмена остается только формальной.',
                tone: 'default',
            },
            {
                id: 'timeouts',
                eyebrow: 'Секция 2',
                title: 'Timeout это не то же самое, что cancel',
                summary:
                    'Timeout создает внешнее ограничение по времени, а CancellationToken описывает намерение остановить работу.',
                tone: 'default',
            },
        ],
        cards: [
            {
                id: 'token-flow',
                sectionId: 'propagate-token',
                title: 'Зачем передавать токен глубже',
                body: 'Чтобы реальная отмена дошла до IO-операции, а не остановилась на фасаде.',
                status: 'current',
                proposalDecision: null,
            },
        ],
    },
    {
        id: 'async-streams-iasyncenumerable',
        title: 'Async Streams и IAsyncEnumerable',
        folderId: 'data-streams',
        sections: [
            {
                id: 'await-foreach',
                eyebrow: 'Секция 1',
                title: 'Когда полезен await foreach',
                summary:
                    'Когда данные приходят постепенно и не нужно ждать полный список до первого полезного результата.',
                tone: 'default',
            },
            {
                id: 'list-vs-stream',
                eyebrow: 'Секция 2',
                title: 'IAsyncEnumerable vs Task<List<T>>',
                summary:
                    'Первый вариант лучше подходит для потоковой обработки и раннего вывода результата.',
                tone: 'proposal',
            },
        ],
        cards: [
            {
                id: 'async-stream-card',
                sectionId: 'await-foreach',
                title: 'Что дает await foreach',
                body: 'Позволяет обрабатывать элементы по мере поступления, не дожидаясь полной коллекции.',
                status: 'current',
                proposalDecision: null,
            },
        ],
    },
]

function findNoteById(notes: Note[], noteId: string): Note | undefined {
    return notes.find((note) => note.id === noteId)
}

function findSection(note: Note, sectionId: string): Section | undefined {
    return note.sections.find((section) => section.id === sectionId)
}

function findSectionNote(notes: Note[], sectionId: string): Note | undefined {
    return notes.find((note) => note.sections.some((section) => section.id === sectionId))
}

function findFolderById(folders: Folder[], folderId: string): Folder | undefined {
    return folders.find((folder) => folder.id === folderId)
}

function slugify(value: string): string {
    return value
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^\p{L}\p{N}]+/gu, '-')
        .replace(/^-+|-+$/g, '')
        .replace(/-+/g, '-')
}

function createUniqueId(existingIds: Set<string>, value: string, fallback: string): string {
    const base = slugify(value) || fallback
    let candidate = base
    let suffix = 2

    while (existingIds.has(candidate)) {
        candidate = `${base}-${suffix}`
        suffix += 1
    }

    return candidate
}

export function createInitialAppState(): AppState {
    const activeNote = demoNotes[1]!

    return {
        folders: demoFolders,
        notes: demoNotes,
        activeNoteId: activeNote.id,
        activeSectionId: '',
        expandedFolderId: activeNote.folderId,
        cardsSectionId: 'all-sections',
        cardFilter: 'all',
        mode: 'note',
        reviewIndex: 0,
        reviewCardIds: [],
        reviewAnswerVisible: false,
        reviewScore: null,
    }
}

export function getActiveNote(state: AppState): Note {
    return findNoteById(state.notes, state.activeNoteId) ?? state.notes[0]!
}

export function getNotesInFolder(state: AppState, folderId: string): Note[] {
    return state.notes.filter((note) => note.folderId === folderId)
}

export function getCardById(state: AppState, cardId: string): Card {
    for (const note of state.notes) {
        const card = note.cards.find((item) => item.id === cardId)

        if (card) {
            return card
        }
    }

    throw new Error(`Card not found: ${cardId}`)
}

export function getVisibleCards(state: AppState): Card[] {
    const note = getActiveNote(state)

    return note.cards.filter((card) => {
        if (state.cardsSectionId !== 'all-sections' && card.sectionId !== state.cardsSectionId) {
            return false
        }

        switch (state.cardFilter) {
            case 'current':
                return card.status === 'current'
            case 'stale':
                return card.status === 'stale'
            case 'proposal':
                return card.status === 'proposal'
            case 'all':
            default:
                return true
        }
    })
}

export function selectFolder(state: AppState, folderId: string): AppState {
    if (!findFolderById(state.folders, folderId)) {
        return state
    }

    return {
        ...state,
        expandedFolderId: folderId,
    }
}

export function createFolder(state: AppState, name: string): AppState {
    const trimmedName = name.trim()

    if (!trimmedName) {
        return state
    }

    const folderId = createUniqueId(
        new Set(state.folders.map((folder) => folder.id)),
        trimmedName,
        'folder',
    )

    return {
        ...state,
        folders: [...state.folders, { id: folderId, name: trimmedName }],
        expandedFolderId: folderId,
    }
}

export function createNote(state: AppState, title: string): AppState {
    const targetFolderId = state.expandedFolderId || state.folders[0]?.id

    if (!targetFolderId || !findFolderById(state.folders, targetFolderId)) {
        return state
    }

    const noteTitle = title.trim() || 'Новая заметка'
    const noteId = createUniqueId(new Set(state.notes.map((note) => note.id)), noteTitle, 'note')
    const sectionId = `${noteId}-section`
    const newNote: Note = {
        id: noteId,
        title: noteTitle,
        folderId: targetFolderId,
        sections: [
            {
                id: sectionId,
                eyebrow: '',
                title: 'Новый фрагмент',
                summary: 'Добавьте материал, чтобы превратить заметку в карточки.',
                tone: 'default',
            },
        ],
        cards: [],
    }

    return {
        ...state,
        notes: [...state.notes, newNote],
        activeNoteId: noteId,
        activeSectionId: sectionId,
        expandedFolderId: targetFolderId,
        cardsSectionId: sectionId,
        cardFilter: 'all',
        mode: 'note',
        reviewIndex: 0,
        reviewCardIds: [],
        reviewAnswerVisible: false,
        reviewScore: null,
    }
}

export function createPracticeNote(state: AppState, title: string, body: string): AppState {
    const created = createNote(state, title)
    if (created === state || !created.activeSectionId) {
        return state
    }

    return updateSection(created, created.activeSectionId, {
        title: 'Выводы из практики',
        summary: body.trim() || 'Зафиксируйте вывод после практической попытки.',
    })
}

export function createPracticeCard(state: AppState, front: string, back: string): AppState {
    const activeNote = getActiveNote(state)
    const sourceSection =
        activeNote.sections.find((section) => section.id === state.activeSectionId) ??
        activeNote.sections[0]

    if (!sourceSection) {
        return state
    }

    const existingIds = new Set(state.notes.flatMap((note) => note.cards.map((card) => card.id)))
    const cardId = createUniqueId(existingIds, front, 'practice-card')
    const card: Card = {
        id: cardId,
        sectionId: sourceSection.id,
        title: front.trim() || 'Вывод из практики',
        body: back.trim() || 'Дополните ответ после разбора попытки.',
        status: 'current',
        proposalDecision: null,
    }

    return {
        ...state,
        notes: state.notes.map((note) =>
            note.id === activeNote.id ? { ...note, cards: [...note.cards, card] } : note,
        ),
        activeSectionId: sourceSection.id,
        cardsSectionId: sourceSection.id,
    }
}

export function createSection(state: AppState): AppState {
    const activeNote = getActiveNote(state)
    const existingSectionIds = new Set(
        state.notes.flatMap((note) => note.sections.map((section) => section.id)),
    )
    const sectionId = createUniqueId(
        existingSectionIds,
        `${activeNote.id}-section`,
        'section',
    )
    const newSection: Section = {
        id: sectionId,
        eyebrow: '',
        title: null,
        summary: 'Добавьте новый фрагмент заметки, чтобы затем открыть карточки по этой секции.',
        tone: 'default',
    }

    return {
        ...state,
        notes: state.notes.map((note) =>
            note.id === activeNote.id
                ? { ...note, sections: [...note.sections, newSection] }
                : note,
        ),
        activeSectionId: sectionId,
        cardsSectionId: sectionId,
        cardFilter: 'all',
        mode: 'note',
        reviewIndex: 0,
        reviewCardIds: [],
        reviewAnswerVisible: false,
        reviewScore: null,
    }
}

export function updateSection(
    state: AppState,
    sectionId: string,
    updates: { title: string; summary: string },
): AppState {
    const activeNote = getActiveNote(state)

    if (!findSection(activeNote, sectionId)) {
        return state
    }

    const nextTitle = updates.title.trim()

    return {
        ...state,
        notes: state.notes.map((note) => {
            if (note.id !== activeNote.id) {
                return note
            }

            return {
                ...note,
                sections: note.sections.map((section) =>
                    section.id === sectionId
                        ? {
                              ...section,
                              title: nextTitle ? nextTitle : null,
                              summary: updates.summary.trim(),
                          }
                        : section,
                ),
            }
        }),
    }
}

export function deleteSection(state: AppState, sectionId: string): AppState {
    const activeNote = getActiveNote(state)
    const sectionIndex = activeNote.sections.findIndex((section) => section.id === sectionId)

    if (sectionIndex === -1) {
        return state
    }

    const remainingSections = activeNote.sections.filter((section) => section.id !== sectionId)
    const nextActiveSectionId = state.activeSectionId === sectionId ? '' : state.activeSectionId
    const nextCardsSectionId = state.cardsSectionId === sectionId ? 'all-sections' : state.cardsSectionId

    return {
        ...state,
        notes: state.notes.map((note) => {
            if (note.id !== activeNote.id) {
                return note
            }

            return {
                ...note,
                sections: remainingSections,
                cards: note.cards.filter((card) => card.sectionId !== sectionId),
            }
        }),
        activeSectionId: nextActiveSectionId,
        cardsSectionId: nextCardsSectionId,
        mode: 'note',
        reviewIndex: 0,
        reviewCardIds: [],
        reviewAnswerVisible: false,
        reviewScore: null,
    }
}

export function selectNote(state: AppState, noteId: string): AppState {
    const note = findNoteById(state.notes, noteId)

    if (!note) {
        return state
    }
    return {
        ...state,
        activeNoteId: note.id,
        activeSectionId: '',
        expandedFolderId: note.folderId,
        cardsSectionId: 'all-sections',
        cardFilter: 'all',
        mode: 'note',
        reviewIndex: 0,
        reviewCardIds: [],
        reviewAnswerVisible: false,
        reviewScore: null,
    }
}

export function selectSection(state: AppState, sectionId: string): AppState {
    const note = getActiveNote(state)

    if (!findSection(note, sectionId)) {
        return state
    }

    return {
        ...state,
        activeSectionId: sectionId,
        mode: 'note',
        reviewAnswerVisible: false,
        reviewScore: null,
    }
}

export function clearActiveSection(state: AppState): AppState {
    return {
        ...state,
        activeSectionId: '',
        mode: 'note',
        reviewAnswerVisible: false,
        reviewScore: null,
    }
}

export function openCardsForSection(state: AppState, sectionId: string): AppState {
    const note = getActiveNote(state)

    if (!findSection(note, sectionId)) {
        return state
    }

    return {
        ...state,
        activeSectionId: sectionId,
        cardsSectionId: sectionId,
        cardFilter: 'all',
        mode: 'cards',
        reviewIndex: 0,
        reviewCardIds: [],
        reviewAnswerVisible: false,
        reviewScore: null,
    }
}

export function backToNoteFromCards(state: AppState): AppState {
    return {
        ...state,
        activeSectionId:
            state.cardsSectionId === 'all-sections' ? state.activeSectionId : state.cardsSectionId,
        mode: 'note',
        reviewIndex: 0,
        reviewCardIds: [],
        reviewAnswerVisible: false,
        reviewScore: null,
    }
}

export function selectCardsSection(state: AppState, sectionId: CardsSectionId): AppState {
    const note = getActiveNote(state)

    if (sectionId !== 'all-sections' && !findSection(note, sectionId)) {
        return state
    }

    return {
        ...state,
        cardsSectionId: sectionId,
        activeSectionId: sectionId === 'all-sections' ? state.activeSectionId : sectionId,
        mode: 'cards',
        reviewIndex: 0,
        reviewCardIds: [],
        reviewAnswerVisible: false,
        reviewScore: null,
    }
}

export function setCardFilter(state: AppState, cardFilter: CardFilter): AppState {
    return {
        ...state,
        cardFilter,
    }
}

export function markSectionChanged(state: AppState, sectionId: string): AppState {
    return {
        ...state,
        activeSectionId: sectionId,
        notes: state.notes.map((note) => {
            if (note.id !== state.activeNoteId) {
                return note
            }

            return {
                ...note,
                sections: note.sections.map((section) =>
                    section.id === sectionId ? { ...section, tone: 'changed' } : section,
                ),
                cards: note.cards.map((card) => {
                    if (card.sectionId !== sectionId || card.status !== 'current') {
                        return card
                    }

                    return {
                        ...card,
                        status: 'stale',
                    }
                }),
            }
        }),
    }
}

export function setProposalDecision(
    state: AppState,
    cardId: string,
    proposalDecision: ProposalDecision,
): AppState {
    return {
        ...state,
        notes: state.notes.map((note) => ({
            ...note,
            cards: note.cards.map((card) =>
                card.id === cardId ? { ...card, proposalDecision } : card,
            ),
        })),
    }
}

export function enterReview(state: AppState): AppState {
    return {
        ...state,
        mode: 'review',
        reviewIndex: 0,
        reviewCardIds: getVisibleCards(state).map((card) => card.id),
        reviewAnswerVisible: false,
        reviewScore: null,
    }
}

export function revealReviewAnswer(state: AppState): AppState {
    return {
        ...state,
        mode: 'review',
        reviewAnswerVisible: true,
        reviewScore: null,
    }
}

export function getCurrentReviewCard(state: AppState): Card | null {
    const cardId = state.reviewCardIds[state.reviewIndex]

    if (!cardId) {
        return null
    }

    return getCardById(state, cardId)
}

export function nextReviewCard(state: AppState): AppState {
    if (state.reviewCardIds.length === 0) {
        return state
    }

    return {
        ...state,
        mode: 'review',
        reviewIndex: Math.min(state.reviewIndex + 1, state.reviewCardIds.length - 1),
        reviewAnswerVisible: false,
        reviewScore: null,
    }
}

export function openSourceFromReview(state: AppState): AppState {
    const currentCard = getCurrentReviewCard(state)

    if (!currentCard) {
        return {
            ...state,
            mode: 'note',
            reviewAnswerVisible: false,
            reviewScore: null,
        }
    }

    const sourceNote = findSectionNote(state.notes, currentCard.sectionId)

    if (!sourceNote) {
        return {
            ...state,
            mode: 'note',
            reviewAnswerVisible: false,
            reviewScore: null,
        }
    }

    return {
        ...state,
        activeNoteId: sourceNote.id,
        activeSectionId: currentCard.sectionId,
        expandedFolderId: sourceNote.folderId,
        cardsSectionId: currentCard.sectionId,
        cardFilter: 'all',
        mode: 'note',
        reviewIndex: 0,
        reviewCardIds: [],
        reviewAnswerVisible: false,
        reviewScore: null,
    }
}
