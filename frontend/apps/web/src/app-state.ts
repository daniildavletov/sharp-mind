export type SectionTone = 'default' | 'changed' | 'proposal'
export type CardStatus = 'current' | 'stale' | 'proposal'
export type ProposalDecision = 'accepted' | 'rejected' | null
export type CardFilter = 'all' | 'active-section' | 'stale' | 'proposal'
export type AppMode = 'workspace' | 'review'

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

export interface Note {
    id: string
    title: string
    folder: string
    sections: Section[]
    cards: Card[]
}

export interface AppState {
    notes: Note[]
    activeNoteId: string
    activeSectionId: string
    cardFilter: CardFilter
    mode: AppMode
    reviewIndex: number
}

export interface CardGroup {
    section: Section
    cards: Card[]
}

const demoNotes: Note[] = [
    {
        id: 'async-await-basics',
        title: 'База async/await',
        folder: 'Асинхронность в C#',
        sections: [
            {
                id: 'await-basics',
                eyebrow: 'Секция 1',
                title: 'Что на самом деле делает await',
                summary:
                    'await не делает код параллельным автоматически. Он разделяет метод на части и возвращает управление до завершения операции.',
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
        folder: 'Асинхронность в C#',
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
                    'Для проектирования карточек полезно разделять природу ожидания и природу вычисления. Это помогает не смешивать сети, файлы и реальную загрузку CPU.',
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
                    'Именно здесь stale-механика особенно полезна: формулировки карточек быстро устаревают, если в заметке меняется объяснение практических ошибок.',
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
        folder: 'Асинхронность в C#',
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
                body: 'Там, где продолжению не нужен исходный UI или request-контекст.',
                status: 'current',
                proposalDecision: null,
            },
        ],
    },
    {
        id: 'cancellation-token-timeouts',
        title: 'CancellationToken и таймауты',
        folder: 'Асинхронность в C#',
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
        folder: 'Асинхронность в C#',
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

export function createInitialAppState(): AppState {
    const activeNote = demoNotes[1]!

    return {
        notes: demoNotes,
        activeNoteId: activeNote.id,
        activeSectionId: activeNote.sections[0]!.id,
        cardFilter: 'all',
        mode: 'workspace',
        reviewIndex: 0,
    }
}

export function getActiveNote(state: AppState): Note {
    return state.notes.find((note) => note.id === state.activeNoteId) ?? state.notes[0]!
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

export function selectNote(state: AppState, noteId: string): AppState {
    const note = state.notes.find((item) => item.id === noteId)

    if (!note) {
        return state
    }

    return {
        ...state,
        activeNoteId: note.id,
        activeSectionId: note.sections[0]?.id ?? '',
        cardFilter: 'all',
        mode: 'workspace',
    }
}

export function selectSection(state: AppState, sectionId: string): AppState {
    return {
        ...state,
        activeSectionId: sectionId,
        cardFilter: 'active-section',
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
        cardFilter: 'active-section',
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

export function getVisibleCardGroups(state: AppState): CardGroup[] {
    const note = getActiveNote(state)
    const sectionIds =
        state.cardFilter === 'active-section'
            ? new Set([state.activeSectionId])
            : new Set(note.sections.map((section) => section.id))

    return note.sections
        .filter((section) => sectionIds.has(section.id))
        .map((section) => ({
            section,
            cards: note.cards.filter((card) => {
                if (card.sectionId !== section.id) {
                    return false
                }

                switch (state.cardFilter) {
                    case 'stale':
                        return card.status === 'stale'
                    case 'proposal':
                        return card.status === 'proposal'
                    case 'active-section':
                    case 'all':
                    default:
                        return true
                }
            }),
        }))
        .filter((group) => group.cards.length > 0)
}

export function enterReview(state: AppState): AppState {
    return {
        ...state,
        mode: 'review',
        reviewIndex: 0,
    }
}

export function getCurrentReviewCard(state: AppState): Card | null {
    const note = getActiveNote(state)

    return note.cards[state.reviewIndex] ?? null
}

export function nextReviewCard(state: AppState): AppState {
    const note = getActiveNote(state)

    if (note.cards.length === 0) {
        return state
    }

    return {
        ...state,
        mode: 'review',
        reviewIndex: Math.min(state.reviewIndex + 1, note.cards.length - 1),
    }
}

export function openSourceFromReview(state: AppState): AppState {
    const currentCard = getCurrentReviewCard(state)

    if (!currentCard) {
        return {
            ...state,
            mode: 'workspace',
        }
    }

    return {
        ...state,
        mode: 'workspace',
        activeSectionId: currentCard.sectionId,
        cardFilter: 'active-section',
    }
}
