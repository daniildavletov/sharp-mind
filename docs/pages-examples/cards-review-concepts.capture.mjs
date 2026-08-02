import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const requireFromWebApp = createRequire(
    new URL('../../frontend/apps/web/package.json', import.meta.url),
)
const { chromium } = requireFromWebApp('playwright')
const boardPath = new URL('./cards-review-concepts.html', import.meta.url)
const captures = {
    'concept-a': new URL('./assets/cards-concept-a.png', import.meta.url),
    'concept-b': new URL('./assets/cards-concept-b.png', import.meta.url),
    'concept-c': new URL('./assets/cards-concept-c.png', import.meta.url),
    review: new URL('./assets/review-flow.png', import.meta.url),
}

const html = await readFile(boardPath)
const server = createServer((request, response) => {
    response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
    response.end(html)
})

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const address = server.address()
assert.ok(address && typeof address === 'object')

const browser = await chromium.launch({ headless: true })

try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })

    for (const [capture, outputUrl] of Object.entries(captures)) {
        await page.goto(`http://127.0.0.1:${address.port}/?capture=${capture}`)
        await page.evaluate(() => document.fonts.ready)
        await page.screenshot({ path: fileURLToPath(outputUrl) })
        console.log(`captured ${capture} -> ${fileURLToPath(outputUrl)}`)
    }
} finally {
    await browser.close()
    await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()))
    })
}
