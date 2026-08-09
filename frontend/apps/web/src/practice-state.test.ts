import { describe, expect, it } from 'vitest'
import {
    addArtifact,
    addCaseCriterion,
    addCaseInterviewerAnswer,
    addCaseStage,
    completeCurrentStage,
    createBlankCase,
    createInitialPracticeState,
    duplicateActiveCase,
    duplicateCaseCriterion,
    duplicateCaseInterviewerAnswer,
    duplicateCaseStage,
    editActiveCase,
    finishAttempt,
    getActiveAttempt,
    getActiveCase,
    getCaseStageDefinitionStatus,
    getComparisonAttempts,
    continueAfterRubric,
    moveCaseStage,
    moveCaseCriterion,
    moveCaseInterviewerAnswer,
    openPracticeScreen,
    markActiveCaseReady,
    openCaseCreationChooser,
    previewActiveCase,
    removeCaseCriterion,
    removeCaseInterviewerAnswer,
    reorderCaseStage,
    reorderCaseCriterion,
    reorderCaseInterviewerAnswer,
    removeCaseStage,
    revealInterviewerAnswers,
    resumeActiveAttempt,
    selectPracticeStage,
    selectAttemptForDebrief,
    setCriterionAssessment,
    startAttempt,
    tickAttemptTime,
    undoLastBuilderChange,
    updateActiveCaseDetails,
    updateActiveCaseStage,
    updateCaseCriterion,
    updateCaseInterviewerAnswer,
    updateReflection,
    updateStageNotes,
    validateCaseDefinition,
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

    it('creates an independent empty draft without stages', () => {
        const initial = createInitialPracticeState()

        const created = createBlankCase(initial)
        const draft = getActiveCase(created)

        expect(created.screen).toBe('builder')
        expect(draft).toMatchObject({
            title: '',
            summary: '',
            description: '',
            durationMinutes: 60,
            skills: [],
            expectedArtifacts: [],
            stages: [],
            isCustom: true,
            lifecycleStatus: 'draft',
            previousVersionId: null,
        })
        expect(initial.cases).toHaveLength(1)
    })

    it('keeps an in-progress attempt resumable after editing another case', () => {
        const initial = createInitialPracticeState()
        const attemptId = initial.activeAttemptId
        const editedOtherCase = createBlankCase(initial)

        const resumed = resumeActiveAttempt(openPracticeScreen(editedOtherCase, 'dashboard'))

        expect(editedOtherCase.activeAttemptId).toBe(attemptId)
        expect(resumed.screen).toBe('attempt')
        expect(resumed.activeCaseId).toBe(getActiveAttempt(initial)?.caseId)
    })

    it('selects the case that belongs to an attempt before opening its debrief', () => {
        const initial = createInitialPracticeState()
        const completedAttempt = initial.attempts.find((attempt) => attempt.status === 'completed')!
        const withOtherCaseActive = createBlankCase(initial)

        const selected = selectAttemptForDebrief(withOtherCaseActive, completedAttempt.id)

        expect(selected.screen).toBe('debrief')
        expect(selected.activeAttemptId).toBe(completedAttempt.id)
        expect(selected.activeCaseId).toBe(completedAttempt.caseId)
    })

    it('reports all readiness gaps for an empty draft', () => {
        const draft = getActiveCase(createBlankCase(createInitialPracticeState()))

        const validation = validateCaseDefinition(draft)

        expect(validation.valid).toBe(false)
        expect(validation.completionPercentage).toBe(14)
        expect(validation.issues.map((issue) => issue.fieldId)).toEqual([
            'case-title',
            'case-summary',
            'case-description',
            'case-skills',
            'case-artifacts',
            'case-stages',
        ])
    })

    it('adds, edits and restores a deleted stage', () => {
        const blank = createBlankCase(createInitialPracticeState())
        const withStage = addCaseStage(blank)
        const stageId = getActiveCase(withStage).stages[0].id
        const edited = updateActiveCaseStage(withStage, stageId, {
            shortTitle: 'Границы',
            title: 'Уточнение задачи и границ',
            prompt: 'Соберите вопросы интервьюеру.',
            expectedResult: 'Зафиксированы границы решения.',
        })

        const removed = removeCaseStage(edited, stageId)
        const restored = undoLastBuilderChange(removed)

        expect(getActiveCase(removed).stages).toHaveLength(0)
        expect(getActiveCase(restored).stages[0]).toMatchObject({
            id: stageId,
            shortTitle: 'Границы',
            title: 'Уточнение задачи и границ',
        })
    })

    it('edits criteria and prepared interviewer answers', () => {
        const withStage = addCaseStage(createBlankCase(createInitialPracticeState()))
        const stageId = getActiveCase(withStage).stages[0].id
        const withCriterion = addCaseCriterion(withStage, stageId)
        const criterionId = getActiveCase(withCriterion).stages[0].criteria[0].id
        const criterionEdited = updateCaseCriterion(withCriterion, stageId, criterionId, {
            title: 'Границы определены',
            description: 'Явно отделено то, что не входит в решение.',
        })
        const withAnswer = addCaseInterviewerAnswer(criterionEdited, stageId)
        const answerEdited = updateCaseInterviewerAnswer(
            withAnswer,
            stageId,
            0,
            'Оплата выполняется внешним сервисом.',
        )

        expect(getActiveCase(answerEdited).stages[0].criteria[0]).toMatchObject({
            title: 'Границы определены',
            description: 'Явно отделено то, что не входит в решение.',
        })
        expect(getActiveCase(answerEdited).stages[0].interviewerAnswers).toEqual([
            'Оплата выполняется внешним сервисом.',
        ])
    })

    it('derives one semantic completion status for every stage', () => {
        const emptyStage = getActiveCase(
            addCaseStage(createBlankCase(createInitialPracticeState())),
        ).stages[0]
        const incompleteStage = { ...emptyStage, title: 'Требования' }
        const completeStage = {
            ...incompleteStage,
            shortTitle: 'Требования',
            prompt: 'Соберите требования.',
            expectedResult: 'Получен список требований.',
            criteria: [
                {
                    id: 'criterion-1',
                    title: 'Требования приоритизированы',
                    description: 'Основной поток отделён от второстепенного.',
                },
            ],
        }

        expect(getCaseStageDefinitionStatus(emptyStage)).toBe('empty')
        expect(getCaseStageDefinitionStatus(incompleteStage)).toBe('incomplete')
        expect(getCaseStageDefinitionStatus(completeStage)).toBe('complete')
    })

    it('duplicates stages and removes nested items with undo support', () => {
        const copied = duplicateActiveCase(createInitialPracticeState())
        const sourceStage = getActiveCase(copied).stages[0]
        const duplicated = duplicateCaseStage(copied, sourceStage.id)
        const duplicatedStage = getActiveCase(duplicated).stages[1]
        const withoutCriterion = removeCaseCriterion(
            duplicated,
            duplicatedStage.id,
            duplicatedStage.criteria[0].id,
        )
        const withoutAnswer = removeCaseInterviewerAnswer(withoutCriterion, duplicatedStage.id, 0)

        expect(duplicatedStage.id).not.toBe(sourceStage.id)
        expect(duplicatedStage.title).toBe(sourceStage.title)
        expect(getActiveCase(withoutCriterion).stages[1].criteria).toHaveLength(
            duplicatedStage.criteria.length - 1,
        )
        expect(getActiveCase(withoutAnswer).stages[1].interviewerAnswers).toHaveLength(
            (duplicatedStage.interviewerAnswers?.length ?? 0) - 1,
        )
        expect(getActiveCase(undoLastBuilderChange(withoutAnswer)).stages[1].interviewerAnswers).toEqual(
            duplicatedStage.interviewerAnswers,
        )
    })

    it('duplicates criteria and interviewer answers independently', () => {
        const copied = duplicateActiveCase(createInitialPracticeState())
        const stage = getActiveCase(copied).stages[0]
        const criterion = stage.criteria[0]

        const withCriterionCopy = duplicateCaseCriterion(copied, stage.id, criterion.id)
        const withAnswerCopy = duplicateCaseInterviewerAnswer(withCriterionCopy, stage.id, 0)
        const updatedStage = getActiveCase(withAnswerCopy).stages[0]

        expect(updatedStage.criteria[1]).toMatchObject({
            title: criterion.title,
            description: criterion.description,
        })
        expect(updatedStage.criteria[1].id).not.toBe(criterion.id)
        expect(updatedStage.interviewerAnswers?.[1]).toBe(stage.interviewerAnswers?.[0])
    })

    it('invalidates deletion undo after a later edit instead of losing that edit', () => {
        const copied = duplicateActiveCase(createInitialPracticeState())
        const stage = getActiveCase(copied).stages[0]
        const removed = removeCaseCriterion(copied, stage.id, stage.criteria[0].id)

        const edited = updateActiveCaseDetails(removed, { title: 'Новая версия названия' })
        const undoAttempt = undoLastBuilderChange(edited)

        expect(edited.builderUndo).toBeNull()
        expect(getActiveCase(undoAttempt).title).toBe('Новая версия названия')
        expect(getActiveCase(undoAttempt).stages[0].criteria).toHaveLength(
            stage.criteria.length - 1,
        )
    })

    it('accepts a stage when at least one criterion is fully filled', () => {
        const copied = duplicateActiveCase(createInitialPracticeState())
        const stage = getActiveCase(copied).stages[0]
        const withBlankCriterion = addCaseCriterion(copied, stage.id)

        expect(getCaseStageDefinitionStatus(getActiveCase(withBlankCriterion).stages[0])).toBe(
            'complete',
        )
        expect(
            validateCaseDefinition(getActiveCase(withBlankCriterion)).issues.some(
                (issue) => issue.fieldId === `stage-${stage.id}-criteria`,
            ),
        ).toBe(false)
    })

    it('deeply clones list fields when copying and versioning cases', () => {
        const initial = createInitialPracticeState()
        const source = getActiveCase(initial)
        const copiedState = duplicateActiveCase(initial)
        const copied = getActiveCase(copiedState)

        expect(copied.skills).not.toBe(source.skills)
        expect(copied.expectedArtifacts).not.toBe(source.expectedArtifacts)

        const ready = markActiveCaseReady(copiedState)
        const versioned = editActiveCase(startAttempt(ready, 'guided'))
        const version = getActiveCase(versioned)

        expect(version.skills).not.toBe(copied.skills)
        expect(version.expectedArtifacts).not.toBe(copied.expectedArtifacts)
    })

    it('returns a reordered ready case to draft status', () => {
        const ready = markActiveCaseReady(duplicateActiveCase(createInitialPracticeState()))
        const stageId = getActiveCase(ready).stages[1].id

        const moved = moveCaseStage(ready, stageId, 'up')

        expect(getActiveCase(moved).lifecycleStatus).toBe('draft')
    })

    it('reorders stages, criteria and interviewer answers', () => {
        const copied = duplicateActiveCase(createInitialPracticeState())
        const practiceCase = getActiveCase(copied)
        const firstStage = practiceCase.stages[0]
        const lastStage = practiceCase.stages.at(-1)!
        const reorderedStages = reorderCaseStage(copied, lastStage.id, firstStage.id)
        const reorderedCriteria = moveCaseCriterion(
            reorderedStages,
            firstStage.id,
            firstStage.criteria[0].id,
            'down',
        )
        const reorderedAnswers = moveCaseInterviewerAnswer(
            reorderedCriteria,
            firstStage.id,
            0,
            'down',
        )

        expect(getActiveCase(reorderedStages).stages[0].id).toBe(lastStage.id)
        expect(getActiveCase(reorderedCriteria).stages[1].criteria[1].id).toBe(
            firstStage.criteria[0].id,
        )
        expect(getActiveCase(reorderedAnswers).stages[1].interviewerAnswers?.[1]).toBe(
            firstStage.interviewerAnswers?.[0],
        )

        const draggedCriterion = reorderCaseCriterion(
            reorderedAnswers,
            firstStage.id,
            firstStage.criteria[0].id,
            firstStage.criteria[1].id,
        )
        const draggedAnswer = reorderCaseInterviewerAnswer(
            draggedCriterion,
            firstStage.id,
            2,
            0,
        )

        expect(getActiveCase(draggedCriterion).stages[1].criteria[0].id).toBe(
            firstStage.criteria[0].id,
        )
        expect(getActiveCase(draggedAnswer).stages[1].interviewerAnswers?.[0]).toBe(
            firstStage.interviewerAnswers?.[2],
        )
    })

    it('keeps an incomplete case as a draft and exposes readiness gaps', () => {
        const blank = createBlankCase(createInitialPracticeState())

        const rejected = markActiveCaseReady(blank)

        expect(getActiveCase(rejected).lifecycleStatus).toBe('draft')
        expect(rejected.screen).toBe('builder')
        expect(rejected.builderValidation?.valid).toBe(false)
        expect(rejected.builderValidation?.issues[0].fieldId).toBe('case-title')
    })

    it('marks a complete copied template as ready and supports preview', () => {
        const copied = duplicateActiveCase(createInitialPracticeState())

        const preview = previewActiveCase(copied)
        const ready = markActiveCaseReady(copied)

        expect(preview.screen).toBe('case-preview')
        expect(getActiveCase(ready).lifecycleStatus).toBe('ready')
        expect(ready.screen).toBe('case')
    })

    it('opens a creation chooser before creating a custom case', () => {
        const state = openCaseCreationChooser(createInitialPracticeState())

        expect(state.screen).toBe('case-create')
        expect(state.cases).toHaveLength(1)
    })

    it('creates a linked draft version when a case already has attempts', () => {
        const copied = markActiveCaseReady(duplicateActiveCase(createInitialPracticeState()))
        const sourceId = getActiveCase(copied).id
        const withAttempt = startAttempt(copied, 'guided')

        const edited = editActiveCase(withAttempt)

        expect(getActiveCase(edited).id).not.toBe(sourceId)
        expect(getActiveCase(edited).previousVersionId).toBe(sourceId)
        expect(getActiveCase(edited).lifecycleStatus).toBe('draft')
        expect(edited.cases.find((item) => item.id === sourceId)?.lifecycleStatus).toBe('ready')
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
