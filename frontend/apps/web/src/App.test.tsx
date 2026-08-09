import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import App from './App'
import {
    backToNoteFromCards,
    createInitialAppState,
    enterReview,
    openCardsForSection,
    revealReviewAnswer,
} from './app-state'

describe('App', () => {
    it('exposes Practice as a top-level destination and can start there', () => {
        const libraryMarkup = renderToStaticMarkup(<App />)
        const practiceMarkup = renderToStaticMarkup(<App initialArea="practice" />)

        expect(libraryMarkup).toContain('Открыть практику')
        expect(libraryMarkup).toContain('class="practice-header"')
        expect(libraryMarkup).toContain('aria-label="Открыть библиотеку"')
        expect(libraryMarkup).toContain('aria-current="page"')
        expect(libraryMarkup).not.toContain('library-rail__brand')
        expect(libraryMarkup).not.toContain('library-rail__destination')
        expect(practiceMarkup).toContain('practice-dashboard')
        expect(practiceMarkup).toContain('Практика системного проектирования')
    })

    it('renders the note inside the shared workspace with compact section chips', () => {
        const markup = renderToStaticMarkup(<App />)

        expect(markup).toContain('cards-workspace cards-workspace--note')
        expect(markup).toContain('workspace-tabs__tab workspace-tabs__tab--active')
        expect(markup).toContain('note-sheet')
        expect(markup).not.toContain('note-sheet__section--active')
        expect(markup).not.toContain('card-chip card-chip--note')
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
        expect(markup).toContain('aria-label="Открыть карточки: 0 к повторению, 2 всего"')
        expect(markup).toContain('Карточки 5')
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

    it('keeps cards inside the note workspace with a section navigator', () => {
        const state = openCardsForSection(createInitialAppState(), 'io-vs-cpu')
        const markup = renderToStaticMarkup(<App initialState={state} />)

        expect(markup).toContain('cards-workspace')
        expect(markup).toContain('library-rail')
        expect(markup).toContain('workspace-tabs')
        expect(markup).toContain('cards-section-outline')
        expect(markup).toContain('data-section-id="io-vs-cpu"')
        expect(markup).toContain('cards-section-outline__item--active')
        expect(markup).toContain('cards-list__item')
        expect(markup).toContain('<details')
        expect(markup).toContain('I/O-bound и CPU-bound')
        expect(markup).toContain('Все секции')
        expect(markup).toContain('К повторению')
        expect(markup).toContain('Предложения')
        expect(markup).not.toContain('card-grid')
        expect(markup).not.toContain('cards-screen__hero')
        expect(markup).not.toContain('К секциям')
        expect(markup).not.toContain('Вход из секции:')
        expect(markup).not.toContain('0 stale')
        expect(markup).not.toContain('1 proposal')
    })

    it('keeps the shared workspace tabs when returning to the note', () => {
        const cardsState = openCardsForSection(createInitialAppState(), 'io-vs-cpu')
        const noteState = backToNoteFromCards(cardsState)
        const markup = renderToStaticMarkup(<App initialState={noteState} />)

        expect(markup).toContain('cards-workspace cards-workspace--note')
        expect(markup).toContain('cards-workspace__background')
        expect(markup).toContain('library-rail')
        expect(markup).toContain('workspace-tabs')
        expect(markup).toContain('workspace-tabs__tab workspace-tabs__tab--active')
        expect(markup).toContain('aria-selected="true"')
        expect(markup).toContain('Карточки 5')
        expect(markup).toContain('note-sheet')
        expect(markup).not.toContain('note-shell')
        expect(markup).not.toContain('note-workspace__hero')
        expect(markup).not.toContain('cards-board')
    })

    it('shows review as a modal over the section workspace', () => {
        const reviewState = enterReview(openCardsForSection(createInitialAppState(), 'io-vs-cpu'))
        const initialMarkup = renderToStaticMarkup(<App initialState={reviewState} />)
        const revealedMarkup = renderToStaticMarkup(
            <App initialState={revealReviewAnswer(reviewState)} />,
        )
        const initialDialog = initialMarkup.match(
            /<section[^>]*class="review-dialog"[\s\S]*?<\/section>/,
        )?.[0]
        const revealedDialog = revealedMarkup.match(
            /<section[^>]*class="review-dialog"[\s\S]*?<\/section>/,
        )?.[0]

        expect(initialMarkup).toContain('cards-workspace')
        expect(initialMarkup).toContain('cards-workspace__background')
        expect(initialMarkup).toContain('review-overlay')
        expect(initialMarkup).toContain('role="dialog"')
        expect(initialMarkup).toContain('aria-modal="true"')
        expect(initialDialog).toBeTruthy()
        expect(initialDialog).toContain('Показать ответ')
        expect(initialDialog).not.toContain('review-dialog__source')
        expect(initialDialog).not.toContain('Сложно')
        expect(initialDialog).not.toContain('Нормально')
        expect(initialDialog).not.toContain('Легко')
        expect(initialDialog).not.toContain(
            'Внешний ресурс медленный, а процессор в основном ждет завершения операции.',
        )
        expect(revealedDialog).toBeTruthy()
        expect(revealedDialog).toContain('Ответ')
        expect(revealedDialog).toContain('review-dialog__source')
        expect(revealedDialog).not.toContain('Показать ответ')
        expect(revealedDialog).toContain('Сложно')
        expect(revealedDialog).toContain('Нормально')
        expect(revealedDialog).toContain('Легко')
        expect(revealedDialog).toContain(
            'Внешний ресурс медленный, а процессор в основном ждет завершения операции.',
        )
        expect(initialMarkup).not.toContain('review-shell')
        expect(initialMarkup).not.toContain('review-grid')
    })
})
