import assert from 'node:assert/strict'
import { readFile, stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import test from 'node:test'

const requireFromWebApp = createRequire(
    new URL('../../frontend/apps/web/package.json', import.meta.url),
)
const { chromium } = requireFromWebApp('playwright')
const boardPath = new URL('./cards-review-concepts.html', import.meta.url)
const assetUrls = {
    'concept-a': new URL('./assets/cards-concept-a.png', import.meta.url),
    'concept-b': new URL('./assets/cards-concept-b.png', import.meta.url),
    'concept-c': new URL('./assets/cards-concept-c.png', import.meta.url),
    review: new URL('./assets/review-flow.png', import.meta.url),
}

function getPngSize(buffer) {
    const signature = buffer.subarray(1, 4).toString('ascii')
    assert.equal(signature, 'PNG')

    return {
        width: buffer.readUInt32BE(16),
        height: buffer.readUInt32BE(20),
    }
}

async function startBoardServer() {
    const html = await readFile(boardPath)
    const server = createServer((request, response) => {
        if (request.url === '/favicon.ico') {
            response.writeHead(204).end()
            return
        }

        response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
        response.end(html)
    })

    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
    const address = server.address()
    assert.ok(address && typeof address === 'object')

    return {
        server,
        url: `http://127.0.0.1:${address.port}`,
    }
}

test('renders every capture at 1440×900 without horizontal overflow', { timeout: 30_000 }, async () => {
    const { server, url } = await startBoardServer()
    const browser = await chromium.launch({ headless: true })

    try {
        const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
        const boardStats = await stat(boardPath)

        for (const [capture, assetUrl] of Object.entries(assetUrls)) {
            await page.goto(`${url}/?capture=${capture}`)
            await page.evaluate(() => document.fonts.ready)

            const dimensions = await page.evaluate(() => ({
                innerWidth: window.innerWidth,
                innerHeight: window.innerHeight,
                scrollWidth: document.documentElement.scrollWidth,
                scrollHeight: document.documentElement.scrollHeight,
            }))

            assert.deepEqual(dimensions, {
                innerWidth: 1440,
                innerHeight: 900,
                scrollWidth: 1440,
                scrollHeight: 900,
            })

            const frame = await page.locator('.concept-block.is-capture .concept-screen').boundingBox()
            assert.deepEqual(frame, { x: 0, y: 0, width: 1440, height: 900 })

            if (capture === 'review') {
                const steps = page.locator('[data-review-step]')
                assert.equal(await steps.count(), 2)
                for (let index = 0; index < 2; index += 1) {
                    assert.equal(await steps.nth(index).locator('[data-review-question]').count(), 1)
                    assert.equal(await steps.nth(index).locator('.review-card__counter').count(), 1)
                }
                assert.equal(await page.locator('.review-topbar').getByText('Что делает await').count(), 0)
            }

            const savedPng = await readFile(assetUrl)
            const currentPng = await page.screenshot()
            const assetStats = await stat(assetUrl)
            assert.deepEqual(getPngSize(savedPng), { width: 1440, height: 900 })
            assert.deepEqual(getPngSize(currentPng), { width: 1440, height: 900 })
            assert.ok(
                assetStats.mtimeMs >= boardStats.mtimeMs,
                `${capture} PNG predates the HTML; recapture it from the current board`,
            )
        }
    } finally {
        await browser.close()
        await new Promise((resolve, reject) => {
            server.close((error) => (error ? reject(error) : resolve()))
        })
    }
})
