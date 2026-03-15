import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App', () => {
    it('renders the Russian concept layout for async notes and cards', () => {
        const markup = renderToStaticMarkup(<App />)

        expect(markup).toContain('Библиотека')
        expect(markup).toContain('Карточки')
        expect(markup).toContain('Перейти в review')
        expect(markup).toContain('Task vs Thread vs ThreadPool')
    })

    it('renders mixed note content and cards grouped by sections', () => {
        const markup = renderToStaticMarkup(<App />)

        expect(markup).toContain('I/O-bound и CPU-bound')
        expect(markup).toContain('await Task.WhenAll(fetchUsersTask, fetchOrdersTask);')
        expect(markup).toContain('Карточки по секциям')
        expect(markup).toContain('Источник: Где заканчивается поток и начинается задача')
        expect(markup).toContain('Нужно проверить')
    })
})
