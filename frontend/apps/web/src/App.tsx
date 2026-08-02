import { useState, type KeyboardEvent, type MouseEvent } from 'react'
import {
    backToNoteFromCards,
    clearActiveSection,
    createFolder,
    createInitialAppState,
    createNote,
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
    { id: 'current', label: 'Актуальные' },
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
}

function App({ initialState }: AppProps) {
    const [state, setState] = useState(() => initialState ?? createInitialAppState())
    const [createMenuOpen, setCreateMenuOpen] = useState(false)
    const [pendingCreate, setPendingCreate] = useState<'folder' | 'note' | null>(null)
    const [draftName, setDraftName] = useState('')
    const [editingSectionId, setEditingSectionId] = useState<string | null>(null)
    const [draftSectionTitle, setDraftSectionTitle] = useState('')
    const [draftSectionSummary, setDraftSectionSummary] = useState('')

    const activeNote = getActiveNote(state)
    const visibleCards = getVisibleCards(state)
    const visibleCardStats = getCardStats(visibleCards)
    const noteCardStats = getCardStats(activeNote.cards)
    const folderGroups = state.folders.map((folder) => ({
        folder,
        notes: getNotesInFolder(state, folder.id),
    }))
    const cardsSection =
        state.cardsSectionId === 'all-sections'
            ? undefined
            : activeNote.sections.find((section) => section.id === state.cardsSectionId)
    const reviewCard = getCurrentReviewCard(state)
    const reviewSection = activeNote.sections.find((section) => section.id === reviewCard?.sectionId)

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

    if (state.mode === 'review') {
        if (!reviewCard) {
            return (
                <main className="review-shell">
                    <section className="review-empty">
                        <button
                            className="back-button"
                            onClick={() => {
                                setState((current) => ({ ...current, mode: 'cards' }))
                            }}
                            type="button"
                        >
                            ← К карточкам
                        </button>
                        <p className="eyebrow">Режим повторения</p>
                        <h1 className="review-empty__title">Нет карточек для повторения</h1>
                        <p className="review-empty__body">
                            Вернитесь к экрану карточек и выберите другой фильтр или секцию.
                        </p>
                    </section>
                </main>
            )
        }

        return (
            <main className="review-shell">
                <header className="review-shell__hero">
                    <div className="review-shell__hero-main">
                        <button
                            className="back-button"
                            onClick={() => {
                                setState((current) => ({
                                    ...current,
                                    mode: 'cards',
                                    reviewAnswerVisible: false,
                                    reviewScore: null,
                                }))
                            }}
                            type="button"
                        >
                            ← К карточкам
                        </button>
                        <p className="eyebrow">Режим повторения</p>
                        <h1 className="review-shell__title">{reviewCard.title}</h1>
                        <p className="review-shell__subtitle">
                            Источник: {activeNote.title} · {getSectionTitle(reviewSection)}
                        </p>
                    </div>

                    <div className="review-shell__hero-side">
                        <span className={`status-badge status-badge--${reviewCard.status}`}>
                            {cardStatusLabels[reviewCard.status]}
                        </span>
                        <span className="review-shell__meta">
                            Карточка {state.reviewIndex + 1} из {state.reviewCardIds.length}
                        </span>
                    </div>
                </header>

                <section className="review-grid">
                    <article className="review-card review-card--prompt">
                        <p className="eyebrow">Вопрос</p>
                        <h2>{reviewCard.title}</h2>
                    </article>

                    {state.reviewAnswerVisible ? (
                        <article className="review-card review-card--answer">
                            <p className="eyebrow">Ответ</p>
                            <p>{reviewCard.body}</p>
                        </article>
                    ) : (
                        <article className="review-card review-card--placeholder">
                            <p className="eyebrow">Ответ</p>
                            <p>Сначала ответьте устно, затем откройте ответ для сверки.</p>
                        </article>
                    )}
                </section>

                <footer className="review-shell__footer">
                    {state.reviewAnswerVisible ? (
                        <div className="review-shell__scores">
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
                                        setState((current) => moveToNextReviewStep(current))
                                    }}
                                    type="button"
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    ) : (
                        <button
                            className="primary-button"
                            onClick={() => {
                                setState((current) => revealReviewAnswer(current))
                            }}
                            type="button"
                        >
                            Показать ответ
                        </button>
                    )}

                    <button
                        className="ghost-button"
                        onClick={() => {
                            setState((current) => openSourceFromReview(current))
                        }}
                        type="button"
                    >
                        Открыть источник
                    </button>
                </footer>
            </main>
        )
    }

    if (state.mode === 'cards') {
        return (
            <main className="cards-screen">
                <header className="cards-screen__hero">
                    <div className="cards-screen__hero-main">
                        <button
                            className="back-button"
                            onClick={() => {
                                setState((current) => backToNoteFromCards(current))
                            }}
                            type="button"
                        >
                            ← К секциям
                        </button>
                        <p className="eyebrow">Карточки заметки</p>
                        <h1 className="cards-screen__title">{activeNote.title}</h1>
                        <p className="cards-screen__subtitle">
                            {state.cardsSectionId === 'all-sections'
                                ? 'Открыты карточки всей заметки.'
                                : `Сейчас открыт раздел «${getSectionTitle(cardsSection)}».`}
                        </p>
                    </div>

                    <div className="cards-screen__hero-side">
                        <div className="cards-screen__stats">
                            <span>Всего: {noteCardStats.total}</span>
                            <span>К повторению: {noteCardStats.stale}</span>
                            <span>Предложения: {noteCardStats.proposal}</span>
                        </div>
                        <button
                            className="primary-button"
                            onClick={() => {
                                setState((current) => enterReview(current))
                            }}
                            type="button"
                        >
                            Перейти к повторению
                        </button>
                    </div>
                </header>

                <section className="cards-screen__toolbar">
                    <div className="chip-row" aria-label="Секции заметки">
                        <button
                            className={`chip ${
                                state.cardsSectionId === 'all-sections' ? 'chip--active' : ''
                            }`}
                            onClick={() => {
                                setState((current) => selectCardsSection(current, 'all-sections'))
                            }}
                            type="button"
                        >
                            Все секции
                        </button>
                        {activeNote.sections.map((section) => (
                            <button
                                className={`chip ${
                                    state.cardsSectionId === section.id ? 'chip--active' : ''
                                }`}
                                key={section.id}
                                onClick={() => {
                                    setState((current) => selectCardsSection(current, section.id))
                                }}
                                type="button"
                            >
                                {getSectionTitle(section)}
                            </button>
                        ))}
                    </div>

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
                </section>

                <section className="cards-screen__content">
                    <div className="cards-screen__content-header">
                        <div>
                            <p className="eyebrow">Текущий срез</p>
                            <h2>
                                {state.cardsSectionId === 'all-sections'
                                    ? 'Все карточки заметки'
                                    : getSectionTitle(cardsSection)}
                            </h2>
                        </div>
                        <div className="cards-screen__microstats">
                            <span>Видно: {visibleCardStats.total}</span>
                            <span>Актуальные: {visibleCardStats.current}</span>
                            <span>К повторению: {visibleCardStats.stale}</span>
                        </div>
                    </div>

                    {visibleCards.length === 0 ? (
                        <div className="empty-state">
                            Для выбранной секции и фильтра пока нет карточек.
                        </div>
                    ) : (
                        <div className="card-grid">
                            {visibleCards.map((card) => {
                                const sourceSection = activeNote.sections.find(
                                    (section) => section.id === card.sectionId,
                                )

                                return (
                                    <article className="card-item" key={card.id}>
                                        <div className="card-item__topline">
                                            <p className="eyebrow">Карточка</p>
                                            <span
                                                className={`status-badge status-badge--${card.status}`}
                                            >
                                                {card.proposalDecision
                                                    ? proposalDecisionLabels[card.proposalDecision]
                                                    : cardStatusLabels[card.status]}
                                            </span>
                                        </div>

                                        <h3 className="card-item__title">{card.title}</h3>
                                        <p className="card-item__body">{card.body}</p>

                                        {state.cardsSectionId === 'all-sections' ? (
                                            <p className="card-item__source">
                                                Источник: {getSectionTitle(sourceSection)}
                                            </p>
                                        ) : null}

                                        <div className="card-item__actions">
                                            <button
                                                className="ghost-button ghost-button--small"
                                                onClick={() => {
                                                    setState((current) =>
                                                        openReviewSource(current, card.sectionId),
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
                                    </article>
                                )
                            })}
                        </div>
                    )}
                </section>
            </main>
        )
    }

    return (
        <main className="note-shell">
            <aside className="library-rail">
                <div className="library-rail__brand">
                    <div className="library-rail__badge">SM</div>
                    <div>
                        <p className="eyebrow">Библиотека</p>
                        <h1 className="library-rail__title">Sharp Mind</h1>
                    </div>
                </div>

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
                                                        setState((current) =>
                                                            selectNote(current, note.id),
                                                        )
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

            <section className="note-workspace" onClick={handleNoteWorkspaceClick}>
                <header className="note-workspace__hero">
                    <div className="note-workspace__heading">
                        <p className="eyebrow">Заметка</p>
                        <h2 className="note-workspace__title">{activeNote.title}</h2>
                    </div>
                    <div className="note-workspace__summary">
                        <CardChip
                            onClick={() => {
                                setState((current) =>
                                    selectCardsSection(current, 'all-sections'),
                                )
                            }}
                            stale={noteCardStats.stale}
                            tone="note"
                            total={noteCardStats.total}
                        />
                    </div>
                </header>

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
        </main>
    )
}

export default App
