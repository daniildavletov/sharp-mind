import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import Practice from './Practice'
import {
    completeCurrentStage,
    createBlankCase,
    createInitialPracticeState,
    duplicateActiveCase,
    finishAttempt,
    getActiveCase,
    markActiveCaseReady,
    openCaseCreationChooser,
    openPracticeScreen,
    previewActiveCase,
    removeCaseCriterion,
    startAttempt,
} from './practice-state'

const callbacks = {
    onBackToLibrary: () => undefined,
    onCreateNote: () => undefined,
    onCreateCard: () => undefined,
}

describe('Practice', () => {
    it('renders the practice dashboard with a resumable attempt and history', () => {
        const markup = renderToStaticMarkup(
            <Practice initialState={createInitialPracticeState()} {...callbacks} />,
        )

        expect(markup).toContain('practice-dashboard')
        expect(markup).toContain('Практика системного проектирования')
        expect(markup).toContain('Продолжить попытку')
        expect(markup).toContain('Система заказов и резервирования товара')
        expect(markup).toContain('История попыток')
        expect(markup).toContain('Создать свой кейс')
    })

    it('matches the selected stage-ribbon workspace without generated assumptions', () => {
        const state = openPracticeScreen(createInitialPracticeState(), 'attempt')
        const markup = renderToStaticMarkup(<Practice initialState={state} {...callbacks} />)

        expect(markup).toContain('practice-route')
        expect(markup).toContain('Системный контекст и компоненты')
        expect(markup).toContain('ЭТАП 4 ИЗ 10')
        expect(markup).toContain('РЕЗУЛЬТАТ ЭТАПА')
        expect(markup).toContain('Зафиксируйте границы системы, ключевые компоненты')
        expect(markup).toContain('practice-editor')
        expect(markup).toContain('Допущения')
        expect(markup).toContain('C4 Context')
        expect(markup).toContain('Sequence: резервирование')
        expect(markup).toContain('practice-stage-context__back')
        expect(markup).toContain('Завершить этап')
        expect(markup).not.toContain('Мои допущения')
        expect(markup).not.toContain('Критерии самопроверки')
        expect(markup).not.toContain('↶')
        expect(markup).not.toContain('↷')
    })

    it('keeps rubric hints and previous work hidden during simulation', () => {
        const state = startAttempt(createInitialPracticeState(), 'simulation')
        const markup = renderToStaticMarkup(<Practice initialState={state} {...callbacks} />)

        expect(markup).toContain('Симуляция · 60 минут')
        expect(markup).toContain('60:00')
        expect(markup).not.toContain('РЕЗУЛЬТАТ ЭТАПА')
        expect(markup).not.toContain('Критерии самопроверки')
        expect(markup).not.toContain('Предыдущая попытка')
    })

    it('renders the rubric only after completing a stage', () => {
        const state = completeCurrentStage(startAttempt(createInitialPracticeState(), 'guided'))
        const markup = renderToStaticMarkup(<Practice initialState={state} {...callbacks} />)

        expect(markup).toContain('practice-rubric')
        expect(markup).toContain('Самопроверка этапа')
        expect(markup).toContain('Пользователи и цели определены')
        expect(markup).toContain('Не рассмотрел')
        expect(markup).toContain('Рассмотрел')
        expect(markup).toContain('Обосновал')
        expect(markup).toContain('Доказательство')
    })

    it('renders a debrief with knowledge extraction and comparison', () => {
        const state = finishAttempt(openPracticeScreen(createInitialPracticeState(), 'attempt'))
        const markup = renderToStaticMarkup(<Practice initialState={state} {...callbacks} />)

        expect(markup).toContain('practice-debrief')
        expect(markup).toContain('Разбор попытки')
        expect(markup).toContain('Создать заметку')
        expect(markup).toContain('Создать карточку')
        expect(markup).toContain('Сравнить попытки')
        expect(markup).not.toContain('Итоговый балл')
    })

    it('renders a copied case in the full two-column editor', () => {
        const state = duplicateActiveCase(createInitialPracticeState())
        const markup = renderToStaticMarkup(<Practice initialState={state} {...callbacks} />)

        expect(markup).toContain('practice-builder')
        expect(markup).toContain('practice-builder__shell')
        expect(markup).toContain('Система заказов и резервирования товара — копия')
        expect(markup).toContain('Настройки кейса')
        expect(markup).toContain('Порядок этапов')
        expect(markup).toContain('Короткое название')
        expect(markup).toContain('Критерии самопроверки')
        expect(markup).toContain('Ответы интервьюера')
        expect(markup).toContain('Готовность кейса')
        expect(markup).toContain('Предпросмотр')
        expect(markup).toContain('Сделать готовым')
        expect(markup).toContain('aria-label="Этап готов"')
        expect(markup).not.toContain('Сохранить кейс')
    })

    it('opens a blank editor on general case settings', () => {
        const state = createBlankCase(createInitialPracticeState())
        const markup = renderToStaticMarkup(<Practice initialState={state} {...callbacks} />)

        expect(markup).toContain('Общие данные')
        expect(markup).toContain('Название кейса')
        expect(markup).toContain('Краткая постановка')
        expect(markup).toContain('Полная постановка')
        expect(markup).toContain('Тренируемые области')
        expect(markup).toContain('Ожидаемые артефакты')
        expect(markup).toContain('Новый этап')
    })

    it('offers duplication for nested criteria and interviewer answers', () => {
        const state = duplicateActiveCase(createInitialPracticeState())
        const markup = renderToStaticMarkup(<Practice initialState={state} {...callbacks} />)

        expect(markup).toContain('aria-label="Дублировать критерий 1"')
        expect(markup).toContain('aria-label="Дублировать ответ 1"')
    })

    it('previews a draft without exposing attempt controls', () => {
        const state = previewActiveCase(duplicateActiveCase(createInitialPracticeState()))
        const markup = renderToStaticMarkup(<Practice initialState={state} {...callbacks} />)

        expect(markup).toContain('Предпросмотр кейса')
        expect(markup).toContain('Вернуться в редактор')
        expect(markup).not.toContain('Выберите режим')
    })

    it('shows readiness gaps inside the editor after a rejected publish action', () => {
        const state = markActiveCaseReady(createBlankCase(createInitialPracticeState()))
        const markup = renderToStaticMarkup(<Practice initialState={state} {...callbacks} />)

        expect(markup).toContain('Добавьте название кейса.')
        expect(markup).toContain('aria-invalid="true"')
        expect(markup).toContain('Осталось заполнить: 6')
    })

    it('shows every readiness gap instead of truncating the list', () => {
        const state = markActiveCaseReady(createBlankCase(createInitialPracticeState()))
        const markup = renderToStaticMarkup(<Practice initialState={state} {...callbacks} />)

        expect(markup).toContain('Добавьте хотя бы один этап.')
    })

    it('makes the first missing criteria group focusable and invalid', () => {
        const copied = duplicateActiveCase(createInitialPracticeState())
        const stage = getActiveCase(copied).stages[0]
        const withoutCriteria = stage.criteria.reduce(
            (current, criterion) => removeCaseCriterion(current, stage.id, criterion.id),
            copied,
        )
        const state = markActiveCaseReady(withoutCriteria)
        const markup = renderToStaticMarkup(<Practice initialState={state} {...callbacks} />)

        expect(markup).toContain(`id="stage-${stage.id}-criteria"`)
        expect(markup).toContain('tabindex="-1"')
        expect(markup).toContain('aria-invalid="true"')
    })

    it('offers editing for a ready custom case', () => {
        const state = markActiveCaseReady(duplicateActiveCase(createInitialPracticeState()))
        const markup = renderToStaticMarkup(<Practice initialState={state} {...callbacks} />)

        expect(markup).toContain('Редактировать кейс')
        expect(markup).toContain('Выберите режим')
    })

    it('offers blank and template-based ways to create a case', () => {
        const state = openCaseCreationChooser(createInitialPracticeState())
        const markup = renderToStaticMarkup(<Practice initialState={state} {...callbacks} />)

        expect(markup).toContain('practice-case-create')
        expect(markup).toContain('Как начать свой кейс?')
        expect(markup).toContain('Создать с нуля')
        expect(markup).toContain('Взять готовый кейс за основу')
        expect(markup).toContain('Система заказов и резервирования товара')
    })

    it('shows custom drafts in a separate My cases section', () => {
        const created = duplicateActiveCase(createInitialPracticeState())
        const state = openPracticeScreen(created, 'dashboard')
        const markup = renderToStaticMarkup(<Practice initialState={state} {...callbacks} />)

        expect(markup).toContain('Мои кейсы')
        expect(markup).toContain('Черновик')
        expect(markup).toContain('Продолжить редактирование')
        expect(markup).toContain('Система заказов и резервирования товара — копия')
    })

    it('keeps the original attempt context on the dashboard after creating a draft', () => {
        const created = createBlankCase(createInitialPracticeState())
        const state = openPracticeScreen(created, 'dashboard')
        const markup = renderToStaticMarkup(<Practice initialState={state} {...callbacks} />)

        expect(markup).toContain('Текущая попытка')
        expect(markup).toContain('Этап 4 из 10 · Учебный режим')
    })
})
