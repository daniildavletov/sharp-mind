import { describe, expect, it } from 'vitest'
import {
    addArtifact,
    completeCurrentStage,
    createInitialPracticeState,
    duplicateActiveCase,
    finishAttempt,
    getActiveAttempt,
    getActiveCase,
    getComparisonAttempts,
    continueAfterRubric,
    moveCaseStage,
    openPracticeScreen,
    revealInterviewerAnswers,
    selectPracticeStage,
    setCriterionAssessment,
    startAttempt,
    tickAttemptTime,
    updateActiveCaseDetails,
    updateReflection,
    updateStageNotes,
} from './practice-state'

describe('practice-state', () => {
    it('starts with a resumable guided attempt and an earlier completed attempt', () => {
        const state = createInitialPracticeState()
        const attempt = getActiveAttempt(state)

        expect(state.screen).toBe('dashboard')
        expect(getActiveCase(state).title).toBe('Система заказов и резервирования товара')
        expect(attempt?.mode).toBe('guided')
        expect(attempt?.currentStageId).toBe('system-context')
        expect(state.attempts.some((item) => item.status === 'completed')).toBe(true)
    })

    it('starts a fresh simulation without exposing previous attempts for comparison', () => {
        const initial = createInitialPracticeState()

        const state = startAttempt(initial, 'simulation')

        expect(getActiveAttempt(state)?.mode).toBe('simulation')
        expect(getActiveAttempt(state)?.currentStageId).toBe('problem-boundaries')
        expect(state.screen).toBe('attempt')
        expect(getComparisonAttempts(state)).toEqual([])
        expect(getActiveAttempt(selectPracticeStage(state, 'system-context'))?.stages['system-context'].notes).toBe('')
    })

    it('opens the rubric only after the current stage is completed', () => {
        const state = startAttempt(createInitialPracticeState(), 'guided')

        const completed = completeCurrentStage(state)

        expect(completed.screen).toBe('rubric')
        expect(getActiveAttempt(completed)?.stages['problem-boundaries'].status).toBe('completed')
    })

    it('requires evidence before a criterion can be marked as justified', () => {
        const initial = completeCurrentStage(startAttempt(createInitialPracticeState(), 'guided'))
        const criterionId = getActiveCase(initial).stages[0].criteria[0].id

        const rejected = setCriterionAssessment(initial, criterionId, 'justified', null)
        const accepted = setCriterionAssessment(initial, criterionId, 'justified', 'stage-notes')

        expect(rejected.assessmentError).toBe('Для уровня «Обосновал» выберите доказательство.')
        expect(getActiveAttempt(rejected)?.stages['problem-boundaries'].assessments).toEqual({})
        expect(
            getActiveAttempt(accepted)?.stages['problem-boundaries'].assessments[criterionId],
        ).toEqual({ level: 'justified', evidenceId: 'stage-notes' })
    })

    it('keeps artifact metadata attached to the stage that produced it', () => {
        const initial = startAttempt(createInitialPracticeState(), 'guided')

        const state = addArtifact(initial, {
            title: 'C4 Context',
            kind: 'link',
            location: 'https://example.com/c4-context',
        })

        const artifact = getActiveAttempt(state)?.artifacts.at(-1)
        expect(artifact).toMatchObject({
            stageId: 'problem-boundaries',
            title: 'C4 Context',
            kind: 'link',
            location: 'https://example.com/c4-context',
        })
    })

    it('duplicates a template before editing or reordering it', () => {
        const initial = createInitialPracticeState()
        const original = getActiveCase(initial)

        const duplicated = duplicateActiveCase(initial)
        const edited = updateActiveCaseDetails(duplicated, {
            title: 'Мой сервис резервирования',
            summary: 'Практика согласованности и конкурентных изменений.',
        })
        const moved = moveCaseStage(edited, 'system-context', 'up')

        expect(getActiveCase(moved).title).toBe('Мой сервис резервирования')
        expect(getActiveCase(moved).isCustom).toBe(true)
        expect(getActiveCase(moved).stages[2].id).toBe('system-context')
        expect(initial.cases.find((item) => item.id === original.id)?.title).toBe(original.title)
        expect(initial.cases.find((item) => item.id === original.id)?.stages[3].id).toBe(
            'system-context',
        )
    })

    it('reveals comparison only after the second attempt is finished', () => {
        const initial = startAttempt(createInitialPracticeState(), 'simulation')

        const finished = finishAttempt(initial)

        expect(finished.screen).toBe('debrief')
        expect(getComparisonAttempts(finished)).toHaveLength(2)
    })

    it('updates the current stage notes and supports free stage navigation', () => {
        const initial = openPracticeScreen(createInitialPracticeState(), 'attempt')

        const selected = selectPracticeStage(initial, 'data-model')
        const updated = updateStageNotes(selected, 'Сущности: Order, Reservation, StockItem.')

        expect(getActiveAttempt(updated)?.currentStageId).toBe('data-model')
        expect(getActiveAttempt(updated)?.stages['data-model'].status).toBe('in-progress')
        expect(getActiveAttempt(updated)?.stages['data-model'].notes).toContain('Reservation')
    })

    it('reveals prepared interviewer answers only through an explicit action', () => {
        const initial = startAttempt(createInitialPracticeState(), 'guided')

        const revealed = revealInterviewerAnswers(initial)

        expect(getActiveAttempt(initial)?.stages['problem-boundaries'].interviewerAnswersRevealed).toBe(
            false,
        )
        expect(
            getActiveAttempt(revealed)?.stages['problem-boundaries'].interviewerAnswersRevealed,
        ).toBe(true)
    })

    it('continues from the rubric to the next incomplete stage', () => {
        const completed = completeCurrentStage(startAttempt(createInitialPracticeState(), 'guided'))

        const continued = continueAfterRubric(completed)

        expect(continued.screen).toBe('attempt')
        expect(getActiveAttempt(continued)?.currentStageId).toBe('requirements')
        expect(getActiveAttempt(continued)?.stages.requirements.status).toBe('in-progress')
    })

    it('tracks elapsed time and stores a debrief reflection locally', () => {
        const initial = startAttempt(createInitialPracticeState(), 'simulation')

        const updated = updateReflection(tickAttemptTime(initial), 'Сначала проверять инварианты.')

        expect(getActiveAttempt(updated)?.elapsedSeconds).toBe(1)
        expect(getActiveAttempt(updated)?.reflection).toBe('Сначала проверять инварианты.')
    })
})
