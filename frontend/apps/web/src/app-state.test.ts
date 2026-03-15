import { describe, expect, it } from 'vitest'
import {
    createInitialAppState,
    enterReview,
    getActiveNote,
    getCardById,
    getCurrentReviewCard,
    getVisibleCardGroups,
    markSectionChanged,
    openSourceFromReview,
    nextReviewCard,
    selectNote,
    selectSection,
    setProposalDecision,
} from './app-state'

describe('app-state', () => {
    it('selects a note and resets the active section to the first section of that note', () => {
        const state = createInitialAppState()

        const nextState = selectNote(state, 'cancellation-token-timeouts')
        const activeNote = getActiveNote(nextState)

        expect(activeNote.id).toBe('cancellation-token-timeouts')
        expect(nextState.activeSectionId).toBe(activeNote.sections[0]?.id)
        expect(nextState.cardFilter).toBe('all')
    })

    it('selects a section and narrows visible cards to that section', () => {
        const state = createInitialAppState()

        const nextState = selectSection(state, 'io-vs-cpu')
        const groups = getVisibleCardGroups(nextState)

        expect(nextState.activeSectionId).toBe('io-vs-cpu')
        expect(nextState.cardFilter).toBe('active-section')
        expect(groups).toHaveLength(1)
        expect(groups[0]?.section.id).toBe('io-vs-cpu')
        expect(groups[0]?.cards).toHaveLength(1)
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

    it('enters review mode and exposes the current review card', () => {
        const state = createInitialAppState()

        const nextState = enterReview(state)
        const currentCard = getCurrentReviewCard(nextState)

        expect(nextState.mode).toBe('review')
        expect(currentCard?.id).toBe('await-meaning')
    })

    it('returns from review to the source note and source section', () => {
        const state = createInitialAppState()
        const reviewState = nextReviewCard(enterReview(state))
        const reviewedCard = getCurrentReviewCard(reviewState)
        const nextState = openSourceFromReview(reviewState)

        expect(reviewedCard?.id).toBe('task-vs-thread')
        expect(nextState.mode).toBe('workspace')
        expect(nextState.activeNoteId).toBe('task-vs-thread-threadpool')
        expect(nextState.activeSectionId).toBe(reviewedCard?.sectionId)
        expect(nextState.cardFilter).toBe('active-section')
    })
})
