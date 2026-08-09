import { BookOpen, Rows } from '@phosphor-icons/react'
import type { ReactNode } from 'react'

interface SharpMindHeaderProps {
    active: 'library' | 'practice'
    onOpenLibrary: () => void
    onOpenPractice: () => void
    onBrandClick?: () => void
    trailing?: ReactNode
}

function SharpMindHeader({
    active,
    onOpenLibrary,
    onOpenPractice,
    onBrandClick,
    trailing,
}: SharpMindHeaderProps) {
    return (
        <header className="practice-header">
            <button
                aria-label="Открыть Sharp Mind"
                className="practice-brand"
                type="button"
                onClick={onBrandClick ?? (active === 'library' ? onOpenLibrary : onOpenPractice)}
            >
                <span className="practice-brand__mark">SM</span>
                <span>Sharp Mind</span>
            </button>
            <nav className="practice-header__nav" aria-label="Основные разделы">
                <button
                    aria-current={active === 'library' ? 'page' : undefined}
                    aria-label="Открыть библиотеку"
                    className={active === 'library' ? 'is-active' : ''}
                    type="button"
                    onClick={onOpenLibrary}
                >
                    <BookOpen aria-hidden="true" size={17} weight="regular" />
                    Библиотека
                </button>
                <button
                    aria-current={active === 'practice' ? 'page' : undefined}
                    aria-label="Открыть практику"
                    className={active === 'practice' ? 'is-active' : ''}
                    type="button"
                    onClick={onOpenPractice}
                >
                    <Rows aria-hidden="true" size={17} weight="regular" />
                    Практика
                </button>
            </nav>
            {trailing ? <div className="practice-header__trailing">{trailing}</div> : null}
        </header>
    )
}

export default SharpMindHeader
