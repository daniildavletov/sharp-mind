import { describe, expect, it } from 'vitest'
import {
    backToNoteFromCards,
    clearActiveSection,
    createFolder,
    createNote,
    createPracticeCard,
    createPracticeNote,
    createSection,
    createInitialAppState,
    deleteSection,
    enterReview,
    getActiveNote,
    getCardById,
    getCurrentReviewCard,
    getVisibleCards,
    markSectionChanged,
    nextReviewCard,
    openCardsForSection,
    openSourceFromReview,
    revealReviewAnswer,
    selectFolder,
    selectCardsSection,
    selectNote,
    selectSection,
    setCardFilter,
    setProposalDecision,
    updateSection,
} from './app-state'

describe('app-state', () => {
    it('starts on the note screen without an active section highlight', () => {
        const state = createInitialAppState()

        expect(state.mode).toBe('note')
        expect(state.activeSectionId).toBe('')
        expect(state.cardsSectionId).toBe('all-sections')
    })

    it('selects a note without auto-activating a section', () => {
        const state = createInitialAppState()

        const nextState = selectNote(state, 'cancellation-token-timeouts')
        const activeNote = getActiveNote(nextState)

        expect(activeNote.id).toBe('cancellation-token-timeouts')
        expect(nextState.expandedFolderId).toBe('reliability')
        expect(nextState.activeSectionId).toBe('')
        expect(nextState.cardsSectionId).toBe('all-sections')
        expect(nextState.mode).toBe('note')
    })

    it('creates a new folder and expands it in the tree', () => {
        const state = createInitialAppState()

        const nextState = createFolder(state, 'Практика и шаблоны')
        const createdFolder = nextState.folders.at(-1)

        expect(createdFolder?.name).toBe('Практика и шаблоны')
        expect(nextState.expandedFolderId).toBe(createdFolder?.id)
    })

    it('creates a new note in the expanded folder and selects it', () => {
        const state = selectFolder(createInitialAppState(), 'reliability')

        const nextState = createNote(state, 'Поведение таймаутов')
        const activeNote = getActiveNote(nextState)

        expect(activeNote.title).toBe('Поведение таймаутов')
        expect(activeNote.folderId).toBe('reliability')
        expect(nextState.expandedFolderId).toBe('reliability')
        expect(nextState.mode).toBe('note')
    })

    it('creates a new section at the end of the active note and selects it', () => {
        const state = createInitialAppState()

        const nextState = createSection(state)
        const activeNote = getActiveNote(nextState)
        const createdSection = activeNote.sections.at(-1)

        expect(activeNote.sections).toHaveLength(getActiveNote(state).sections.length + 1)
        expect(createdSection?.title).toBeNull()
        expect(createdSection?.summary).toBe(
            'Добавьте новый фрагмент заметки, чтобы затем открыть карточки по этой секции.',
        )
        expect(nextState.activeSectionId).toBe(createdSection?.id)
        expect(nextState.cardsSectionId).toBe(createdSection?.id)
        expect(nextState.mode).toBe('note')
    })

    it('creates an explicit practice reflection note in the current library folder', () => {
        const initial = createInitialAppState()

        const state = createPracticeNote(
            initial,
            'Разбор: система резервирования',
            'Сначала сформулировать инварианты.',
        )
        const note = getActiveNote(state)

        expect(note.title).toBe('Разбор: система резервирования')
        expect(note.sections[0].title).toBe('Выводы из практики')
        expect(note.sections[0].summary).toBe('Сначала сформулировать инварианты.')
    })

    it('creates a practice card only after an explicit user action', () => {
        const initial = createInitialAppState()

        const state = createPracticeCard(
            initial,
            'Что проверить перед выбором блокировки?',
            'Инварианты и границу транзакции.',
        )
        const card = getActiveNote(state).cards.at(-1)

        expect(card).toMatchObject({
            title: 'Что проверить перед выбором блокировки?',
            body: 'Инварианты и границу транзакции.',
            status: 'current',
        })
    })

    it('creates globally unique section ids across different notes', () => {
        const firstState = createSection(createInitialAppState())
        const firstSectionId = getActiveNote(firstState).sections.at(-1)?.id

        const secondState = createSection(selectNote(firstState, 'configure-await-sync-context'))
        const secondSectionId = getActiveNote(secondState).sections.at(-1)?.id

        expect(firstSectionId).toBeTruthy()
        expect(secondSectionId).toBeTruthy()
        expect(firstSectionId).not.toBe(secondSectionId)
    })

    it('updates title and summary of the active section', () => {
        const state = createInitialAppState()

        const nextState = updateSection(state, 'thread-vs-task', {
            title: 'Что важно помнить про Task и Thread',
            summary: 'Task описывает работу, а Thread описывает исполнителя на уровне ОС.',
        })
        const activeNote = getActiveNote(nextState)
        const updatedSection = activeNote.sections.find((section) => section.id === 'thread-vs-task')

        expect(updatedSection?.title).toBe('Что важно помнить про Task и Thread')
        expect(updatedSection?.summary).toBe(
            'Task описывает работу, а Thread описывает исполнителя на уровне ОС.',
        )
    })

    it('deletes a section without auto-activating a neighbor', () => {
        const state = createInitialAppState()

        const nextState = deleteSection(state, 'thread-vs-task')
        const activeNote = getActiveNote(nextState)

        expect(activeNote.sections.map((section) => section.id)).not.toContain('thread-vs-task')
        expect(nextState.activeSectionId).toBe('')
        expect(nextState.cardsSectionId).toBe('all-sections')
    })

    it('opens cards screen for the selected section', () => {
        const state = createInitialAppState()

        const nextState = openCardsForSection(state, 'io-vs-cpu')
        const visibleCards = getVisibleCards(nextState)

        expect(nextState.mode).toBe('cards')
        expect(nextState.activeSectionId).toBe('io-vs-cpu')
        expect(nextState.cardsSectionId).toBe('io-vs-cpu')
        expect(visibleCards.map((card) => card.id)).toEqual(['io-definition'])
    })

    it('returns from cards screen back to note screen with the current section selected', () => {
        const state = createInitialAppState()
        const cardsState = selectCardsSection(openCardsForSection(state, 'thread-vs-task'), 'pitfalls')

        const nextState = backToNoteFromCards(cardsState)

        expect(nextState.mode).toBe('note')
        expect(nextState.activeSectionId).toBe('pitfalls')
    })

    it('filters cards by section and status inside cards mode', () => {
        const state = createInitialAppState()
        const cardsState = openCardsForSection(state, 'thread-vs-task')

        const nextState = setCardFilter(selectCardsSection(cardsState, 'all-sections'), 'stale')

        expect(getVisibleCards(nextState).map((card) => card.id)).toEqual([
            'stale-pitfall',
            'when-all-order',
        ])
    })

    it('marks only related cards as stale when a section changes', () => {
        const state = createInitialAppState()

        const nextState = markSectionChanged(state, 'pitfalls')
        const changedCard = getCardById(nextState, 'stale-pitfall')
        const untouchedCard = getCardById(nextState, 'task-vs-thread')

        expect(changedCard.status).toBe('stale')
        expect(untouchedCard.status).toBe('current')
    })

    it('stores proposal decision locally for the selected card', () => {
        const state = createInitialAppState()

        const nextState = setProposalDecision(state, 'io-definition', 'accepted')
        const changedCard = getCardById(nextState, 'io-definition')

        expect(changedCard.status).toBe('proposal')
        expect(changedCard.proposalDecision).toBe('accepted')
    })

    it('enters review mode from cards screen and uses the visible cards order', () => {
        const state = createInitialAppState()
        const cardsState = openCardsForSection(state, 'thread-vs-task')

        const nextState = enterReview(cardsState)
        const currentCard = getCurrentReviewCard(nextState)

        expect(nextState.mode).toBe('review')
        expect(nextState.reviewAnswerVisible).toBe(false)
        expect(currentCard?.id).toBe('await-meaning')
    })

    it('reveals the answer without changing the current review card', () => {
        const state = enterReview(openCardsForSection(createInitialAppState(), 'thread-vs-task'))

        const nextState = revealReviewAnswer(state)

        expect(nextState.reviewIndex).toBe(0)
        expect(nextState.reviewAnswerVisible).toBe(true)
        expect(nextState.reviewScore).toBeNull()
        expect(getCurrentReviewCard(nextState)?.id).toBe('await-meaning')
    })

    it('moves to the next review card and hides the answer again', () => {
        const state = revealReviewAnswer(
            enterReview(openCardsForSection(createInitialAppState(), 'thread-vs-task')),
        )

        const nextState = nextReviewCard(state)

        expect(nextState.reviewIndex).toBe(1)
        expect(nextState.reviewAnswerVisible).toBe(false)
        expect(getCurrentReviewCard(nextState)?.id).toBe('task-vs-thread')
    })

    it('returns from review to the note source section of the current card', () => {
        const state = createInitialAppState()
        const reviewState = nextReviewCard(enterReview(openCardsForSection(state, 'thread-vs-task')))
        const reviewedCard = getCurrentReviewCard(reviewState)
        const nextState = openSourceFromReview(reviewState)

        expect(reviewedCard?.id).toBe('task-vs-thread')
        expect(nextState.mode).toBe('note')
        expect(nextState.activeNoteId).toBe('task-vs-thread-threadpool')
        expect(nextState.activeSectionId).toBe(reviewedCard?.sectionId)
    })

    it('selects a section on the note screen without opening cards mode', () => {
        const state = createInitialAppState()

        const nextState = selectSection(state, 'code-example')

        expect(nextState.mode).toBe('note')
        expect(nextState.activeSectionId).toBe('code-example')
    })

    it('clears the active section highlight without changing the current note context', () => {
        const state = selectSection(createInitialAppState(), 'pitfalls')

        const nextState = clearActiveSection(state)

        expect(nextState.activeSectionId).toBe('')
        expect(nextState.activeNoteId).toBe(state.activeNoteId)
        expect(nextState.cardsSectionId).toBe(state.cardsSectionId)
        expect(nextState.mode).toBe('note')
    })
})
