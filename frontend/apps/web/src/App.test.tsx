import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import App from './App'
import {
    createInitialAppState,
    enterReview,
    openCardsForSection,
    revealReviewAnswer,
} from './app-state'

describe('App', () => {
    it('renders the note screen with compact card chips for notes and sections', () => {
        const markup = renderToStaticMarkup(<App />)

        expect(markup).toContain('note-sheet')
        expect(markup).not.toContain('note-sheet__section--active')
        expect(markup).toContain('card-chip card-chip--note')
        expect(markup).toContain('card-chip card-chip--section')
        expect(markup).toContain('card-chip__tooltip')
        expect(markup).toContain('section-card__icon-actions')
        expect(markup).not.toContain('role="button"')
        expect(markup).not.toContain('tabindex="0"')
        const firstSectionMeta = markup.match(
            /section-card__meta-top">([\s\S]*?)<\/div><\/div><\/div><p class="section-card__body">/,
        )?.[1]
        expect(firstSectionMeta).toBeTruthy()
        expect(firstSectionMeta!.indexOf('section-card__icon-actions')).toBeGreaterThan(-1)
        expect(firstSectionMeta!.indexOf('card-chip card-chip--section')).toBeGreaterThan(-1)
        expect(firstSectionMeta!.indexOf('status-badge')).toBeGreaterThan(-1)
        expect(firstSectionMeta!.indexOf('card-chip card-chip--section')).toBeLessThan(
            firstSectionMeta!.indexOf('status-badge'),
        )
        expect(markup).toContain('Добавить секцию')
        expect(markup).toContain('Создать')
        expect(markup).toContain('Редактировать секцию')
        expect(markup).toContain('Удалить секцию')
        expect(markup).toContain('Модель выполнения')
        expect(markup).toContain('Task, Thread и ThreadPool')
        expect(markup).toContain('Без названия')
        expect(markup).toContain('aria-label="Открыть карточки: 2 к повторению, 5 всего"')
        expect(markup).toContain('aria-label="Открыть карточки: 0 к повторению, 2 всего"')
        expect(markup).toContain('card-chip__value card-chip__value--stale">2<')
        expect(markup).toContain('card-chip__value">5<')
        expect(markup).toContain('card-chip__divider">/<')
        expect(markup).not.toContain('Новая заметка')
        expect(markup).not.toContain('Активная секция')
        expect(markup).not.toContain('Секция 2')
        expect(markup).not.toContain('Секция без заголовка')
        expect(markup).not.toContain('Открыть карточки активной секции')
        expect(markup).not.toContain('Выделить секцию')
        expect(markup).not.toContain(
            'Экран секций сфокусирован только на заметке. Карточки открываются как отдельный режим по клику из секции.',
        )
        expect(markup).not.toContain('на проверке')
        expect(markup).not.toContain('>Редактировать</button>')
        expect(markup).not.toContain('>Открыть карточки</button>')
        expect(markup).not.toContain('>Открыть</button>')
        expect(markup).not.toContain('summary-pill')
        expect(markup).not.toContain('К секциям')
        expect(markup).not.toContain('Все секции')
    })

    it('renders a dedicated cards screen for the selected section', () => {
        const state = openCardsForSection(createInitialAppState(), 'io-vs-cpu')
        const markup = renderToStaticMarkup(<App initialState={state} />)

        expect(markup).toContain('К секциям')
        expect(markup).toContain('Карточки заметки')
        expect(markup).toContain('I/O-bound и CPU-bound')
        expect(markup).toContain('Все секции')
        expect(markup).toContain('К повторению')
        expect(markup).toContain('Предложения')
        expect(markup).not.toContain('Вход из секции:')
        expect(markup).not.toContain('0 stale')
        expect(markup).not.toContain('1 proposal')
    })

    it('shows a dedicated reveal step before review scoring', () => {
        const reviewState = enterReview(openCardsForSection(createInitialAppState(), 'io-vs-cpu'))
        const initialMarkup = renderToStaticMarkup(<App initialState={reviewState} />)
        const revealedMarkup = renderToStaticMarkup(
            <App initialState={revealReviewAnswer(reviewState)} />,
        )

        expect(initialMarkup).toContain('Режим повторения')
        expect(initialMarkup).toContain('Показать ответ')
        expect(initialMarkup).not.toContain('Сложно')
        expect(initialMarkup).not.toContain('Нормально')
        expect(initialMarkup).not.toContain('Легко')
        expect(initialMarkup).not.toContain(
            'Внешний ресурс медленный, а процессор в основном ждет завершения операции.',
        )
        expect(revealedMarkup).toContain('Ответ')
        expect(revealedMarkup).not.toContain('Показать ответ')
        expect(revealedMarkup).toContain('Сложно')
        expect(revealedMarkup).toContain('Нормально')
        expect(revealedMarkup).toContain('Легко')
        expect(revealedMarkup).toContain(
            'Внешний ресурс медленный, а процессор в основном ждет завершения операции.',
        )
    })
})
