import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import Practice from './Practice'
import {
    completeCurrentStage,
    createInitialPracticeState,
    duplicateActiveCase,
    finishAttempt,
    openPracticeScreen,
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

    it('renders a copied case in the lightweight template editor', () => {
        const state = duplicateActiveCase(createInitialPracticeState())
        const markup = renderToStaticMarkup(<Practice initialState={state} {...callbacks} />)

        expect(markup).toContain('practice-builder')
        expect(markup).toContain('Настройка собственного кейса')
        expect(markup).toContain('Система заказов и резервирования товара — копия')
        expect(markup).toContain('Порядок этапов')
        expect(markup).toContain('Сохранить кейс')
    })
})
