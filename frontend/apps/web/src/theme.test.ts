import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const srcDir = resolve(import.meta.dirname)
const normalizeLineEndings = (value: string) => value.replace(/\r\n/g, '\n')
const indexCss = normalizeLineEndings(readFileSync(resolve(srcDir, 'index.css'), 'utf8'))
const appCss = normalizeLineEndings(readFileSync(resolve(srcDir, 'App.css'), 'utf8'))
const practiceCss = normalizeLineEndings(readFileSync(resolve(srcDir, 'Practice.css'), 'utf8'))

describe('theme', () => {
    it('defines Catppuccin Latte tokens with mauve accent', () => {
        expect(indexCss).toContain('--accent: #8839ef;')
        expect(indexCss).toContain('--latte-base: #ffffff;')
        expect(indexCss).toContain('--surface-panel: #fafbff;')
        expect(indexCss).toContain('--surface-elevated: #ffffff;')
        expect(indexCss).toContain('--latte-surface0: #ccd0da;')
        expect(indexCss).toContain('--latte-text: #4c4f69;')
    })

    it('uses shared accent and surface variables in app styles', () => {
        expect(appCss).toContain('var(--accent)')
        expect(appCss).toContain('background: var(--surface-elevated);')
        expect(appCss).toContain('background: #ffffff;')
        expect(appCss).toContain('.card-chip__tooltip {\n  position: absolute;')
        expect(appCss).toContain('bottom: calc(100% + 0.48rem);')
        expect(appCss).toContain('.card-chip--note .card-chip__tooltip {\n  left: auto;\n  right: 0;')
        expect(appCss).toContain('.note-workspace__summary {\n  justify-content: flex-end;\n  align-items: center;\n  align-self: end;')
        expect(appCss).toContain('.note-workspace__heading {\n  display: grid;\n  gap: 0.14rem;\n  min-width: 0;')
        expect(appCss).toContain('.note-sheet {\n  display: grid;\n  border-radius: 1.6rem;\n  overflow: visible;')
        expect(appCss).toContain('white-space: nowrap;')
        expect(appCss).toContain('.note-sheet__add {\n  display: grid;\n  justify-items: center;\n  gap: 0.34rem;\n  padding: 0.95rem 1rem 1.05rem;\n  border-top: 1px solid var(--border-soft);\n  background: #ffffff;')
        expect(appCss).toContain('.note-sheet__section:hover {\n  background: rgba(136, 57, 239, 0.035);\n}')
        expect(appCss).toContain('.note-sheet__section--active {\n  background: rgba(136, 57, 239, 0.035);')
        expect(appCss).toContain('linear-gradient(180deg, #ffffff 0%, rgba(255, 255, 255, 0.98) 100%)')
        expect(appCss).not.toContain('#27453d')
        expect(appCss).not.toContain('#496359')
        expect(appCss).not.toContain('#2d4c41')
        expect(appCss).not.toContain('#506d60')
    })

    it('builds the selected practice layout from the shared theme', () => {
        expect(practiceCss).toContain('var(--accent)')
        expect(practiceCss).toContain('grid-template-columns: repeat(10, minmax(0, 1fr));')
        expect(practiceCss).toContain('grid-template-columns: minmax(220px, 0.23fr) minmax(0, 1fr);')
        expect(practiceCss).toContain('overflow-y: hidden;')
        expect(practiceCss).toContain('.practice-attempt__progress {\n  position: relative;')
        expect(practiceCss).toContain('margin-bottom: -28px;')
        expect(practiceCss).toContain('.practice-editor textarea {')
        expect(practiceCss).toContain('font-size: 0.76rem;')
        expect(practiceCss).toContain('@media (max-width: 980px)')
        expect(practiceCss).not.toContain('linear-gradient')
        expect(practiceCss).not.toContain('radial-gradient')
    })
})
