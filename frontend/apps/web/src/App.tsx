import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import {
    backToNoteFromCards,
    clearActiveSection,
    createFolder,
    createInitialAppState,
    createNote,
    createPracticeCard,
    createPracticeNote,
    createSection,
    deleteSection,
    enterReview,
    getActiveNote,
    getCurrentReviewCard,
    getNotesInFolder,
    getVisibleCards,
    nextReviewCard,
    openCardsForSection,
    openSourceFromReview,
    revealReviewAnswer,
    selectCardsSection,
    selectFolder,
    selectNote,
    selectSection,
    setCardFilter,
    setProposalDecision,
    updateSection,
    type AppState,
    type Card,
    type CardFilter,
    type Note,
    type Section,
} from './app-state'
import Practice from './Practice'
import SharpMindHeader from './SharpMindHeader'
import './App.css'

const sectionToneLabels = {
    default: 'Актуальна',
    changed: 'Изменено',
    proposal: 'Есть предложение',
} as const

const cardStatusLabels = {
    current: 'Актуальна',
    stale: 'К повторению',
    proposal: 'Есть предложение',
} as const

const proposalDecisionLabels = {
    accepted: 'Принято',
    rejected: 'Отклонено',
} as const

const createTargetLabels = {
    folder: 'Новая папка',
    note: 'Новая заметка',
} as const

const createTargetPlaceholders = {
    folder: 'Например, Параллелизм',
    note: 'Например, SemaphoreSlim и очереди',
} as const

const cardsFilterItems: Array<{ id: CardFilter; label: string }> = [
    { id: 'all', label: 'Все' },
    { id: 'stale', label: 'К повторению' },
    { id: 'proposal', label: 'Предложения' },
]

interface CardChipProps {
    stale: number
    total: number
    tone: 'note' | 'section'
    onClick: (event: MouseEvent<HTMLButtonElement>) => void
}

function getSectionTitle(section: Section | undefined): string {
    if (!section) {
        return 'Без названия'
    }

    return section.title ?? 'Без названия'
}

function getSectionCardStats(note: Note, sectionId: string) {
    const cards = note.cards.filter((card) => card.sectionId === sectionId)

    return {
        total: cards.length,
        stale: cards.filter((card) => card.status === 'stale').length,
        proposal: cards.filter((card) => card.status === 'proposal').length,
    }
}

function getCardStats(cards: Card[]) {
    return {
        total: cards.length,
        current: cards.filter((card) => card.status === 'current').length,
        stale: cards.filter((card) => card.status === 'stale').length,
        proposal: cards.filter((card) => card.status === 'proposal').length,
    }
}

function getCardChipLabel(stale: number, total: number): string {
    return `Открыть карточки: ${stale} к повторению, ${total} всего`
}

function getCardChipTooltip(stale: number, total: number): string {
    return `К повторению: ${stale} / Всего: ${total}`
}

function CardChip({ stale, total, tone, onClick }: CardChipProps) {
    return (
        <button
            aria-label={getCardChipLabel(stale, total)}
            className={`card-chip card-chip--${tone}`}
            onClick={onClick}
            title={getCardChipTooltip(stale, total)}
            type="button"
        >
            <span className="card-chip__tooltip">{getCardChipTooltip(stale, total)}</span>
            <span aria-hidden="true" className="card-chip__icon">
                <svg fill="none" height="14" viewBox="0 0 24 24" width="14">
                    <path
                        d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v11A2.5 2.5 0 0 1 16.5 20h-9A2.5 2.5 0 0 1 5 17.5v-11Z"
                        stroke="currentColor"
                        strokeLinejoin="round"
                        strokeWidth="1.7"
                    />
                    <path
                        d="M8 9h8M8 12h8M8 15h5"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeWidth="1.7"
                    />
                </svg>
            </span>
            <span className={`card-chip__value ${stale > 0 ? 'card-chip__value--stale' : ''}`}>
                {stale}
            </span>
            <span aria-hidden="true" className="card-chip__divider">
                /
            </span>
            <span className="card-chip__value">{total}</span>
        </button>
    )
}

function renderSectionRichContent(section: Section) {
    return (
        <>
            <p className="section-card__body">{section.summary}</p>
            {section.callout ? <div className="section-card__callout">{section.callout}</div> : null}
            {section.bulletGroups ? (
                <ul className="section-card__list">
                    {section.bulletGroups.map((group) => (
                        <li key={group.label}>
                            <strong>{group.label}</strong>
                            <ul>
                                {group.items.map((item) => (
                                    <li key={item}>{item}</li>
                                ))}
                            </ul>
                        </li>
                    ))}
                </ul>
            ) : null}
            {section.orderedItems ? (
                <ol className="section-card__list section-card__list--ordered">
                    {section.orderedItems.map((item) => (
                        <li key={item}>{item}</li>
                    ))}
                </ol>
            ) : null}
            {section.code ? (
                <pre className="section-card__code-block">
                    <code>{section.code}</code>
                </pre>
            ) : null}
        </>
    )
}

function handleComposerKeyDown(
    event: KeyboardEvent<HTMLInputElement>,
    onSubmit: () => void,
    onCancel: () => void,
) {
    if (event.key === 'Enter') {
        event.preventDefault()
        onSubmit()
    }

    if (event.key === 'Escape') {
        event.preventDefault()
        onCancel()
    }
}

function stopPropagation(event: MouseEvent<HTMLElement>) {
    event.stopPropagation()
}

function stopKeyPropagation(event: KeyboardEvent<HTMLElement>) {
    event.stopPropagation()
}

function openReviewSource(state: AppState, sectionId: string): AppState {
    return backToNoteFromCards(selectCardsSection(state, sectionId))
}

function moveToNextReviewStep(state: AppState): AppState {
    if (state.reviewIndex >= state.reviewCardIds.length - 1) {
        return {
            ...state,
            mode: 'cards',
            reviewAnswerVisible: false,
            reviewScore: null,
        }
    }

    return nextReviewCard(state)
}

interface AppProps {
    initialState?: AppState
    initialArea?: 'library' | 'practice'
}

function App({ initialState, initialArea = 'library' }: AppProps) {
    const [state, setState] = useState(() => initialState ?? createInitialAppState())
    const [area, setArea] = useState<'library' | 'practice'>(initialArea)
    const [createMenuOpen, setCreateMenuOpen] = useState(false)
    const [pendingCreate, setPendingCreate] = useState<'folder' | 'note' | null>(null)
    const [draftName, setDraftName] = useState('')
    const [editingSectionId, setEditingSectionId] = useState<string | null>(null)
    const [draftSectionTitle, setDraftSectionTitle] = useState('')
    const [draftSectionSummary, setDraftSectionSummary] = useState('')
    const reviewDialogRef = useRef<HTMLElement>(null)

    const activeNote = getActiveNote(state)
    const visibleCards = getVisibleCards(state)
    const noteCardStats = getCardStats(activeNote.cards)
    const folderGroups = state.folders.map((folder) => ({
        folder,
        notes: getNotesInFolder(state, folder.id),
    }))
    const reviewCard = getCurrentReviewCard(state)
    const reviewSection = activeNote.sections.find((section) => section.id === reviewCard?.sectionId)

    useEffect(() => {
        if (state.mode !== 'review') {
            return
        }

        const previouslyFocused = document.activeElement as HTMLElement | null

        const closeOnEscape = (event: globalThis.KeyboardEvent) => {
            if (event.key !== 'Escape') {
                return
            }

            setState((current) => ({
                ...current,
                mode: 'cards',
                reviewAnswerVisible: false,
                reviewScore: null,
            }))
        }

        document.addEventListener('keydown', closeOnEscape)

        return () => {
            document.removeEventListener('keydown', closeOnEscape)
            previouslyFocused?.focus()
        }
    }, [state.mode])

    useEffect(() => {
        if (state.mode !== 'review') {
            return
        }

        const selector = state.reviewAnswerVisible
            ? '.score-button'
            : '[data-review-autofocus]'
        reviewDialogRef.current?.querySelector<HTMLElement>(selector)?.focus()
    }, [state.mode, state.reviewIndex, state.reviewAnswerVisible])

    const closeComposer = () => {
        setPendingCreate(null)
        setDraftName('')
        setCreateMenuOpen(false)
    }

    const beginCreate = (target: 'folder' | 'note') => {
        setPendingCreate(target)
        setDraftName('')
        setCreateMenuOpen(false)
    }

    const submitCreate = () => {
        if (!pendingCreate) {
            return
        }

        setState((current) =>
            pendingCreate === 'folder'
                ? createFolder(current, draftName)
                : createNote(current, draftName),
        )
        closeComposer()
    }

    const stopEditing = () => {
        setState((current) => clearActiveSection(current))
        setEditingSectionId(null)
        setDraftSectionTitle('')
        setDraftSectionSummary('')
    }

    const beginEditingSection = (section: Section) => {
        setEditingSectionId(section.id)
        setDraftSectionTitle(section.title ?? '')
        setDraftSectionSummary(section.summary)
    }

    const startEditingSection = (section: Section) => {
        setState((current) => selectSection(current, section.id))
        beginEditingSection(section)
    }

    const saveSectionDraft = (sectionId: string) => {
        setState((current) =>
            updateSection(current, sectionId, {
                title: draftSectionTitle,
                summary: draftSectionSummary,
            }),
        )
        stopEditing()
    }

    const removeSection = (sectionId: string) => {
        setState((current) => deleteSection(current, sectionId))
        if (editingSectionId === sectionId) {
            stopEditing()
        }
    }

    const handleNoteWorkspaceClick = (event: MouseEvent<HTMLElement>) => {
        if (editingSectionId) {
            return
        }

        const target = event.target

        if (!(target instanceof Element)) {
            return
        }

        if (
            target.closest('.note-sheet__section') ||
            target.closest('.note-sheet__add') ||
            target.closest('.card-chip')
        ) {
            return
        }

        setState((current) =>
            current.activeSectionId ? clearActiveSection(current) : current,
        )
    }

    if (area === 'practice') {
        return (
            <Practice
                onBackToLibrary={() => setArea('library')}
                onCreateNote={(title, body) => {
                    setState((current) => createPracticeNote(current, title, body))
                    setArea('library')
                }}
                onCreateCard={(front, back) => {
                    setState((current) => createPracticeCard(current, front, back))
                    setArea('library')
                }}
            />
        )
    }

    const renderLibraryRail = () => (
        <aside className="library-rail">
            <div className="library-rail__actions">
                <button
                    className="primary-button primary-button--full"
                    onClick={() => {
                        if (pendingCreate) {
                            closeComposer()
                            return
                        }

                        setCreateMenuOpen((current) => !current)
                    }}
                    type="button"
                >
                    Создать
                </button>

                {createMenuOpen ? (
                    <div className="create-menu">
                        <button
                            className="create-menu__item"
                            onClick={() => {
                                beginCreate('note')
                            }}
                            type="button"
                        >
                            Новая заметка
                        </button>
                        <button
                            className="create-menu__item"
                            onClick={() => {
                                beginCreate('folder')
                            }}
                            type="button"
                        >
                            Новая папка
                        </button>
                    </div>
                ) : null}

                {pendingCreate ? (
                    <div className="create-composer">
                        <label className="create-composer__label" htmlFor="create-item-name">
                            {createTargetLabels[pendingCreate]}
                        </label>
                        <input
                            autoFocus
                            className="create-composer__input"
                            id="create-item-name"
                            onChange={(event) => {
                                setDraftName(event.target.value)
                            }}
                            onKeyDown={(event) => {
                                handleComposerKeyDown(event, submitCreate, closeComposer)
                            }}
                            placeholder={createTargetPlaceholders[pendingCreate]}
                            type="text"
                            value={draftName}
                        />
                        <div className="create-composer__actions">
                            <button
                                className="ghost-button ghost-button--small"
                                onClick={closeComposer}
                                type="button"
                            >
                                Отмена
                            </button>
                            <button
                                className="primary-button primary-button--small"
                                onClick={submitCreate}
                                type="button"
                            >
                                Сохранить
                            </button>
                        </div>
                    </div>
                ) : null}
            </div>

            <nav aria-label="Дерево заметок" className="tree">
                {folderGroups.map(({ folder, notes }) => {
                    const isExpanded = folder.id === state.expandedFolderId

                    return (
                        <div className="tree-group" key={folder.id}>
                            <button
                                className={`tree-folder ${
                                    isExpanded ? 'tree-folder--active' : ''
                                }`}
                                onClick={() => {
                                    setState((current) => selectFolder(current, folder.id))
                                }}
                                type="button"
                            >
                                <span
                                    aria-hidden="true"
                                    className={`tree-folder__caret ${
                                        isExpanded ? 'tree-folder__caret--open' : ''
                                    }`}
                                >
                                    ›
                                </span>
                                <span className="tree-folder__name">{folder.name}</span>
                                <span className="tree-folder__count">{notes.length}</span>
                            </button>

                            {isExpanded ? (
                                <div className="tree-notes">
                                    {notes.length === 0 ? (
                                        <p className="tree-notes__empty">Пока нет заметок</p>
                                    ) : (
                                        notes.map((note) => (
                                            <button
                                                className={`tree-note ${
                                                    note.id === state.activeNoteId
                                                        ? 'tree-note--active'
                                                        : ''
                                                }`}
                                                key={note.id}
                                                onClick={() => {
                                                    setState((current) => selectNote(current, note.id))
                                                }}
                                                type="button"
                                            >
                                                {note.title}
                                            </button>
                                        ))
                                    )}
                                </div>
                            ) : null}
                        </div>
                    )
                })}
            </nav>
        </aside>
    )

    if (state.mode === 'cards' || state.mode === 'review') {
        const isReviewOpen = state.mode === 'review'
        const workspaceSectionId =
            isReviewOpen && reviewCard ? reviewCard.sectionId : state.cardsSectionId
        const workspaceSection =
            workspaceSectionId === 'all-sections'
                ? undefined
                : activeNote.sections.find((section) => section.id === workspaceSectionId)
        const workspaceCards = activeNote.cards.filter((card) => {
            const belongsToSection =
                workspaceSectionId === 'all-sections' || card.sectionId === workspaceSectionId
            const matchesFilter = state.cardFilter === 'all' || card.status === state.cardFilter

            return belongsToSection && matchesFilter
        })
        const workspaceCardStats = getCardStats(workspaceCards)
        const closeReview = () => {
            setState((current) => ({
                ...current,
                mode: 'cards',
                reviewAnswerVisible: false,
                reviewScore: null,
            }))
        }
        const trapReviewFocus = (event: KeyboardEvent<HTMLElement>) => {
            if (event.key !== 'Tab') {
                return
            }

            const focusable = Array.from(
                reviewDialogRef.current?.querySelectorAll<HTMLElement>(
                    'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
                ) ?? [],
            )
            const first = focusable[0]
            const last = focusable[focusable.length - 1]

            if (!first || !last) {
                return
            }

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault()
                last.focus()
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault()
                first.focus()
            }
        }

        return (
            <main className={`cards-workspace ${isReviewOpen ? 'cards-workspace--reviewing' : ''}`}>
                <div
                    aria-hidden={isReviewOpen ? true : undefined}
                    className="cards-workspace__background"
                    inert={isReviewOpen ? true : undefined}
                >
                    <SharpMindHeader
                        active="library"
                        onOpenLibrary={() => setArea('library')}
                        onOpenPractice={() => setArea('practice')}
                    />
                    {renderLibraryRail()}

                    <section className="cards-workspace__main">
                        <header className="cards-workspace__hero">
                            <div className="cards-workspace__heading">
                                <p className="eyebrow">Заметка</p>
                                <h1 className="cards-workspace__title">{activeNote.title}</h1>
                            </div>
                            <div className="cards-workspace__stats" aria-label="Статистика карточек">
                                <span>{noteCardStats.total} карточек</span>
                                <span>{noteCardStats.stale} к повторению</span>
                                <span>{noteCardStats.proposal} предложение</span>
                            </div>
                        </header>

                        <div className="workspace-tabs" role="tablist" aria-label="Режим заметки">
                            <button
                                aria-selected="false"
                                className="workspace-tabs__tab"
                                onClick={() => {
                                    setState((current) => backToNoteFromCards(current))
                                }}
                                role="tab"
                                type="button"
                            >
                                Заметка
                            </button>
                            <button
                                aria-selected="true"
                                className="workspace-tabs__tab workspace-tabs__tab--active"
                                role="tab"
                                type="button"
                            >
                                Карточки {noteCardStats.total}
                            </button>
                        </div>

                        <div className="cards-workspace__toolbar">
                            <div className="chip-row" aria-label="Фильтр карточек">
                                {cardsFilterItems.map((filter) => (
                                    <button
                                        className={`chip ${
                                            state.cardFilter === filter.id ? 'chip--active' : ''
                                        }`}
                                        key={filter.id}
                                        onClick={() => {
                                            setState((current) => setCardFilter(current, filter.id))
                                        }}
                                        type="button"
                                    >
                                        {filter.label}
                                    </button>
                                ))}
                            </div>
                            <button
                                className="primary-button"
                                disabled={visibleCards.length === 0}
                                onClick={() => {
                                    setState((current) => enterReview(current))
                                }}
                                type="button"
                            >
                                Начать повторение
                            </button>
                        </div>

                        <div className="cards-board">
                            <nav className="cards-section-outline" aria-label="Секции карточек">
                                <p className="cards-section-outline__label">Секции</p>
                                <button
                                    className={`cards-section-outline__item ${
                                        workspaceSectionId === 'all-sections'
                                            ? 'cards-section-outline__item--active'
                                            : ''
                                    }`}
                                    data-section-id="all-sections"
                                    onClick={() => {
                                        setState((current) =>
                                            selectCardsSection(current, 'all-sections'),
                                        )
                                    }}
                                    type="button"
                                >
                                    <span>Все секции</span>
                                    <span className="cards-section-outline__count">
                                        {noteCardStats.total}
                                    </span>
                                </button>
                                {activeNote.sections.map((section) => {
                                    const stats = getSectionCardStats(activeNote, section.id)

                                    return (
                                        <button
                                            className={`cards-section-outline__item ${
                                                workspaceSectionId === section.id
                                                    ? 'cards-section-outline__item--active'
                                                    : ''
                                            }`}
                                            data-section-id={section.id}
                                            key={section.id}
                                            onClick={() => {
                                                setState((current) =>
                                                    selectCardsSection(current, section.id),
                                                )
                                            }}
                                            type="button"
                                        >
                                            <span>{getSectionTitle(section)}</span>
                                            <span className="cards-section-outline__count">
                                                {stats.total}
                                            </span>
                                        </button>
                                    )
                                })}
                            </nav>

                            <section className="cards-panel" aria-labelledby="cards-panel-title">
                                <header className="cards-panel__header">
                                    <div className="cards-panel__heading">
                                        <p className="eyebrow">Карточки секции</p>
                                        <h2 id="cards-panel-title">
                                            {workspaceSectionId === 'all-sections'
                                                ? 'Все карточки заметки'
                                                : getSectionTitle(workspaceSection)}
                                        </h2>
                                        {workspaceSection ? (
                                            <p className="cards-panel__summary">
                                                {workspaceSection.summary}
                                            </p>
                                        ) : null}
                                    </div>
                                    <div className="cards-panel__microstats">
                                        <span>{workspaceCardStats.total} видно</span>
                                        <span>{workspaceCardStats.stale} к повторению</span>
                                    </div>
                                </header>

                                {workspaceCards.length === 0 ? (
                                    <div className="empty-state">
                                        Для выбранной секции и фильтра пока нет карточек.
                                    </div>
                                ) : (
                                    <div className="cards-list">
                                        {workspaceCards.map((card) => {
                                            const sourceSection = activeNote.sections.find(
                                                (section) => section.id === card.sectionId,
                                            )

                                            return (
                                                <details className="cards-list__item" key={card.id}>
                                                    <summary className="cards-list__summary">
                                                        <span className="cards-list__question">
                                                            {card.title}
                                                        </span>
                                                        <span className="cards-list__meta">
                                                            <span
                                                                className={`status-badge status-badge--${card.status}`}
                                                            >
                                                                {card.proposalDecision
                                                                    ? proposalDecisionLabels[
                                                                          card.proposalDecision
                                                                      ]
                                                                    : cardStatusLabels[card.status]}
                                                            </span>
                                                            <span className="cards-list__reveal">
                                                                Ответ
                                                            </span>
                                                        </span>
                                                    </summary>
                                                    <div className="cards-list__answer">
                                                        <p>{card.body}</p>
                                                        {workspaceSectionId === 'all-sections' ? (
                                                            <p className="cards-list__source">
                                                                Источник: {getSectionTitle(sourceSection)}
                                                            </p>
                                                        ) : null}
                                                        <div className="cards-list__actions">
                                                            <button
                                                                className="ghost-button ghost-button--small"
                                                                onClick={() => {
                                                                    setState((current) =>
                                                                        openReviewSource(
                                                                            current,
                                                                            card.sectionId,
                                                                        ),
                                                                    )
                                                                }}
                                                                type="button"
                                                            >
                                                                Открыть источник
                                                            </button>
                                                            {card.status === 'proposal' ? (
                                                                <>
                                                                    <button
                                                                        className="ghost-button ghost-button--small"
                                                                        onClick={() => {
                                                                            setState((current) =>
                                                                                setProposalDecision(
                                                                                    current,
                                                                                    card.id,
                                                                                    'accepted',
                                                                                ),
                                                                            )
                                                                        }}
                                                                        type="button"
                                                                    >
                                                                        Принять
                                                                    </button>
                                                                    <button
                                                                        className="ghost-button ghost-button--small"
                                                                        onClick={() => {
                                                                            setState((current) =>
                                                                                setProposalDecision(
                                                                                    current,
                                                                                    card.id,
                                                                                    'rejected',
                                                                                ),
                                                                            )
                                                                        }}
                                                                        type="button"
                                                                    >
                                                                        Отклонить
                                                                    </button>
                                                                </>
                                                            ) : null}
                                                        </div>
                                                    </div>
                                                </details>
                                            )
                                        })}
                                    </div>
                                )}
                            </section>
                        </div>
                    </section>
                </div>

                {isReviewOpen ? (
                    <div className="review-overlay" onMouseDown={closeReview}>
                        <section
                            aria-labelledby="review-dialog-title"
                            aria-modal="true"
                            className="review-dialog"
                            onKeyDown={trapReviewFocus}
                            onMouseDown={(event) => event.stopPropagation()}
                            ref={reviewDialogRef}
                            role="dialog"
                        >
                            <header className="review-dialog__topbar">
                                <div>
                                    <p className="eyebrow">Повторение</p>
                                    {reviewCard ? (
                                        <p className="review-dialog__progress">
                                            Карточка {state.reviewIndex + 1} из{' '}
                                            {state.reviewCardIds.length}
                                        </p>
                                    ) : null}
                                </div>
                                <button
                                    className="ghost-button ghost-button--small"
                                    onClick={closeReview}
                                    type="button"
                                >
                                    Закрыть
                                </button>
                            </header>

                            {reviewCard ? (
                                <>
                                    <div className="review-dialog__prompt">
                                        <span
                                            className={`status-badge status-badge--${reviewCard.status}`}
                                        >
                                            {cardStatusLabels[reviewCard.status]}
                                        </span>
                                        <h2 id="review-dialog-title">{reviewCard.title}</h2>
                                        {!state.reviewAnswerVisible ? (
                                            <p className="review-dialog__hint">
                                                Сформулируйте ответ вслух и только затем откройте его.
                                            </p>
                                        ) : null}
                                    </div>

                                    {state.reviewAnswerVisible ? (
                                        <div className="review-dialog__revealed">
                                            <div className="review-dialog__answer">
                                                <p className="eyebrow">Ответ</p>
                                                <p>{reviewCard.body}</p>
                                            </div>
                                            <p className="review-dialog__source">
                                                Источник: {activeNote.title} ·{' '}
                                                {getSectionTitle(reviewSection)}
                                            </p>
                                            <div className="review-dialog__footer">
                                                <div
                                                    className="review-dialog__scores"
                                                    aria-label="Оценить ответ"
                                                >
                                                    {(
                                                        [
                                                            ['hard', 'Сложно'],
                                                            ['normal', 'Нормально'],
                                                            ['easy', 'Легко'],
                                                        ] as const
                                                    ).map(([score, label]) => (
                                                        <button
                                                            className={`score-button score-button--${score}`}
                                                            key={score}
                                                            onClick={() => {
                                                                setState((current) =>
                                                                    moveToNextReviewStep(current),
                                                                )
                                                            }}
                                                            type="button"
                                                        >
                                                            {label}
                                                        </button>
                                                    ))}
                                                </div>
                                                <button
                                                    className="ghost-button ghost-button--small"
                                                    onClick={() => {
                                                        setState((current) =>
                                                            openSourceFromReview(current),
                                                        )
                                                    }}
                                                    type="button"
                                                >
                                                    Открыть источник
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <button
                                            className="primary-button review-dialog__reveal"
                                            data-review-autofocus
                                            onClick={() => {
                                                setState((current) =>
                                                    revealReviewAnswer(current),
                                                )
                                            }}
                                            type="button"
                                        >
                                            Показать ответ
                                        </button>
                                    )}
                                </>
                            ) : (
                                <div className="review-dialog__empty">
                                    <h2 id="review-dialog-title">Нет карточек для повторения</h2>
                                    <p>
                                        Закройте окно и выберите другую секцию или фильтр.
                                    </p>
                                </div>
                            )}
                        </section>
                    </div>
                ) : null}
            </main>
        )
    }

    return (
        <main className="cards-workspace cards-workspace--note">
            <div className="cards-workspace__background">
                <SharpMindHeader
                    active="library"
                    onOpenLibrary={() => setArea('library')}
                    onOpenPractice={() => setArea('practice')}
                />
                {renderLibraryRail()}

                <section className="cards-workspace__main cards-workspace__main--note">
                    <header className="cards-workspace__hero">
                        <div className="cards-workspace__heading">
                            <p className="eyebrow">Заметка</p>
                            <h1 className="cards-workspace__title">{activeNote.title}</h1>
                        </div>
                        <div className="cards-workspace__stats" aria-label="Статистика карточек">
                            <span>{noteCardStats.total} карточек</span>
                            <span>{noteCardStats.stale} к повторению</span>
                            <span>{noteCardStats.proposal} предложение</span>
                        </div>
                    </header>

                    <div className="workspace-tabs" role="tablist" aria-label="Режим заметки">
                        <button
                            aria-selected="true"
                            className="workspace-tabs__tab workspace-tabs__tab--active"
                            role="tab"
                            type="button"
                        >
                            Заметка
                        </button>
                        <button
                            aria-selected="false"
                            className="workspace-tabs__tab"
                            onClick={() => {
                                setState((current) =>
                                    selectCardsSection(current, current.cardsSectionId),
                                )
                            }}
                            role="tab"
                            type="button"
                        >
                            Карточки {noteCardStats.total}
                        </button>
                    </div>

                    <section
                        className="note-workspace note-workspace--tabbed"
                        onClick={handleNoteWorkspaceClick}
                    >
                        <article className="note-sheet">
                    {activeNote.sections.map((section) => {
                        const sectionStats = getSectionCardStats(activeNote, section.id)
                        const isActive = section.id === state.activeSectionId
                        const isEditing = section.id === editingSectionId

                        return (
                            <section
                                className={`note-sheet__section ${
                                    isActive ? 'note-sheet__section--active' : ''
                                }`}
                                key={section.id}
                            >
                                <div className="section-card__header">
                                    <div className="section-card__copy">
                                        {isEditing ? (
                                            <input
                                                className="section-card__title-input"
                                                onChange={(event) => {
                                                    setDraftSectionTitle(event.target.value)
                                                }}
                                                onClick={stopPropagation}
                                                onKeyDown={stopKeyPropagation}
                                                placeholder="Без названия"
                                                type="text"
                                                value={draftSectionTitle}
                                            />
                                        ) : (
                                            <h3 className="section-card__title">
                                                {getSectionTitle(section)}
                                            </h3>
                                        )}
                                    </div>

                                    <div className="section-card__meta">
                                        <div className="section-card__meta-top">
                                            <div
                                                className={`section-card__icon-actions ${
                                                    isActive ? 'section-card__icon-actions--visible' : ''
                                                }`}
                                            >
                                                <button
                                                    aria-label="Редактировать секцию"
                                                    className={`icon-button icon-button--edit ${
                                                        isEditing ? 'icon-button--selected' : ''
                                                    }`}
                                                    onClick={(event) => {
                                                        stopPropagation(event)
                                                        startEditingSection(section)
                                                    }}
                                                    onKeyDown={stopKeyPropagation}
                                                    type="button"
                                                >
                                                    <svg
                                                        aria-hidden="true"
                                                        fill="none"
                                                        height="16"
                                                        viewBox="0 0 24 24"
                                                        width="16"
                                                    >
                                                        <path
                                                            d="M4 20h4l9.5-9.5a1.5 1.5 0 0 0 0-2.12l-1.88-1.88a1.5 1.5 0 0 0-2.12 0L4 16v4Z"
                                                            stroke="currentColor"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            strokeWidth="1.8"
                                                        />
                                                        <path
                                                            d="m12.5 7.5 4 4"
                                                            stroke="currentColor"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            strokeWidth="1.8"
                                                        />
                                                    </svg>
                                                </button>
                                                <button
                                                    aria-label="Удалить секцию"
                                                    className="icon-button icon-button--danger"
                                                    onClick={(event) => {
                                                        stopPropagation(event)
                                                        removeSection(section.id)
                                                    }}
                                                    onKeyDown={stopKeyPropagation}
                                                    type="button"
                                                >
                                                    <svg
                                                        aria-hidden="true"
                                                        fill="none"
                                                        height="16"
                                                        viewBox="0 0 24 24"
                                                        width="16"
                                                    >
                                                        <path
                                                            d="M9 3h6m-9 4h12m-1 0-.5 11a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2L6 7m4 4v5m4-5v5"
                                                            stroke="currentColor"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            strokeWidth="1.8"
                                                        />
                                                    </svg>
                                                </button>
                                            </div>
                                            <CardChip
                                                onClick={(event) => {
                                                    stopPropagation(event)
                                                    setState((current) =>
                                                        openCardsForSection(current, section.id),
                                                    )
                                                }}
                                                stale={sectionStats.stale}
                                                tone="section"
                                                total={sectionStats.total}
                                            />
                                            <span className="status-badge status-badge--neutral">
                                                {sectionToneLabels[section.tone]}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {isEditing ? (
                                    <div
                                        className="section-card__editor"
                                        onClick={stopPropagation}
                                        onKeyDown={stopKeyPropagation}
                                    >
                                        <textarea
                                            className="section-card__summary-input"
                                            onChange={(event) => {
                                                setDraftSectionSummary(event.target.value)
                                            }}
                                            rows={6}
                                            value={draftSectionSummary}
                                        />
                                    </div>
                                ) : (
                                    renderSectionRichContent(section)
                                )}

                                {isActive ? (
                                    <div className="section-card__actions" onKeyDown={stopKeyPropagation}>
                                        {isEditing ? (
                                            <>
                                                <button
                                                    className="primary-button primary-button--small"
                                                    onClick={(event) => {
                                                        stopPropagation(event)
                                                        saveSectionDraft(section.id)
                                                    }}
                                                    type="button"
                                                >
                                                    Сохранить
                                                </button>
                                                <button
                                                    className="ghost-button ghost-button--small"
                                                    onClick={(event) => {
                                                        stopPropagation(event)
                                                        stopEditing()
                                                    }}
                                                    type="button"
                                                >
                                                    Отмена
                                                </button>
                                            </>
                                        ) : null}
                                    </div>
                                ) : null}
                            </section>
                        )
                    })}

                    <div className="note-sheet__add">
                        <button
                            aria-label="Добавить секцию"
                            className="note-sheet__add-button"
                            onClick={() => {
                                setState((current) => createSection(current))
                            }}
                            type="button"
                        >
                            <span aria-hidden="true">+</span>
                        </button>
                        <span className="note-sheet__add-label">Добавить секцию</span>
                    </div>
                        </article>
                    </section>
                </section>
            </div>
        </main>
    )
}

export default App
