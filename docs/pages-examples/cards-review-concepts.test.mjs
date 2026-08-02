import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const conceptPath = new URL('./cards-review-concepts.html', import.meta.url)

async function readConceptBoard() {
    return readFile(conceptPath, 'utf8')
}

function getScreen(html, id) {
    const startMarker = `<!-- ${id}:start -->`
    const endMarker = `<!-- ${id}:end -->`
    const start = html.indexOf(startMarker)
    const end = html.indexOf(endMarker)

    assert.notEqual(start, -1, `missing ${startMarker}`)
    assert.notEqual(end, -1, `missing ${endMarker}`)

    return html.slice(start, end)
}

test('defines the agreed compact visual scale and current palette', async () => {
    const html = await readConceptBoard()

    assert.match(html, /--rail-width:\s*224px/)
    assert.match(html, /--text-ui:\s*13px/)
    assert.match(html, /--text-content:\s*15px/)
    assert.match(html, /--text-note-title:\s*32px/)
    assert.match(html, /--text-section-title:\s*21px/)
    assert.match(html, /--accent:\s*#8839ef/)
    assert.match(html, /--status-current-fg:\s*#2e7d22/)
})

test('contains the baseline, three card concepts, and review comparison', async () => {
    const html = await readConceptBoard()

    for (const id of ['baseline', 'concept-a', 'concept-b', 'concept-c', 'review']) {
        assert.match(html, new RegExp(`id=["']${id}["']`))
    }

    assert.match(html, /Секционный документ/)
    assert.match(html, /Навигатор секций/)
    assert.match(html, /Inbox карточек/)
})

test('keeps the library rail on every cards screen and removes it from review', async () => {
    const html = await readConceptBoard()

    for (const id of ['concept-a', 'concept-b', 'concept-c']) {
        assert.match(getScreen(html, id), /class=["'][^"']*library-rail/)
    }

    assert.doesNotMatch(getScreen(html, 'review'), /class=["'][^"']*library-rail/)
})

test('renders card answers collapsed by default', async () => {
    const html = await readConceptBoard()
    const cardScreens = ['concept-a', 'concept-b', 'concept-c']
        .map((id) => getScreen(html, id))
        .join('\n')
    const disclosures = [...cardScreens.matchAll(/<details\b[^>]*data-card-answer[^>]*>/g)]

    assert.ok(disclosures.length >= 8, 'expected representative collapsed cards in all concepts')
    for (const disclosure of disclosures) {
        assert.doesNotMatch(disclosure[0], /\sopen(?:\s|=|>)/)
    }
})

test('shows review as two sequential states without repeating the question in a page title', async () => {
    const html = await readConceptBoard()
    const review = getScreen(html, 'review')

    assert.match(review, /data-review-step=["']question["']/)
    assert.match(review, /data-review-step=["']answer["']/)
    assert.doesNotMatch(review, /class=["'][^"']*review-page-title[^"']*["'][^>]*>\s*Что делает await/)
    assert.equal((review.match(/data-review-question/g) ?? []).length, 2)
})

test('documents the five comparison criteria and supports isolated capture URLs', async () => {
    const html = await readConceptBoard()

    for (const criterion of [
        'Непрерывность с главной',
        'Заметность секций',
        'Скорость сканирования',
        'Проверка карточек',
        'Фокус review',
    ]) {
        assert.match(html, new RegExp(criterion))
    }

    assert.match(html, /searchParams\.get\(['"]capture['"]\)/)
    assert.match(html, /capture-mode/)
})
