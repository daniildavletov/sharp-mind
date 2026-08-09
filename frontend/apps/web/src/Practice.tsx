import { useEffect, useMemo, useState } from 'react'
import {
    ArrowDown,
    ArrowClockwise,
    ArrowCounterClockwise,
    ArrowLeft,
    ArrowUp,
    ArrowUpRight,
    BookOpen,
    Check,
    Clock,
    Copy,
    FileImage,
    FileText,
    Link as LinkIcon,
    ListChecks,
    LockSimple,
    NotePencil,
    Plus,
    X,
} from '@phosphor-icons/react'
import {
    addArtifact,
    completeCurrentStage,
    continueAfterRubric,
    createInitialPracticeState,
    duplicateActiveCase,
    finishAttempt,
    getActiveAttempt,
    getActiveCase,
    getComparisonAttempts,
    moveCaseStage,
    openPracticeScreen,
    revealInterviewerAnswers,
    selectPracticeStage,
    setCriterionAssessment,
    startAttempt,
    tickAttemptTime,
    updateActiveCaseDetails,
    updateReflection,
    updateStageNotes,
    type ArtifactKind,
    type CriterionLevel,
    type PracticeAttempt,
    type PracticeCase,
    type PracticeState,
} from './practice-state'
import SharpMindHeader from './SharpMindHeader'
import './Practice.css'

interface PracticeProps {
    initialState?: PracticeState
    onBackToLibrary: () => void
    onCreateNote: (title: string, body: string) => void
    onCreateCard: (front: string, back: string) => void
}

const levelLabels: Record<CriterionLevel, string> = {
    'not-considered': 'Не рассмотрел',
    considered: 'Рассмотрел',
    justified: 'Обосновал',
}

function formatTime(seconds: number): string {
    const safeSeconds = Math.max(0, seconds)
    const minutes = Math.floor(safeSeconds / 60)
    const remainder = safeSeconds % 60
    return `${minutes.toString().padStart(2, '0')}:${remainder.toString().padStart(2, '0')}`
}

function getStage(
    practiceCase: PracticeCase,
    attempt: PracticeAttempt,
) {
    return practiceCase.stages.find((stage) => stage.id === attempt.currentStageId)!
}

function PracticeHeader({
    onBackToLibrary,
    onOpenDashboard,
    trailing,
}: {
    onBackToLibrary: () => void
    onOpenDashboard: () => void
    trailing?: React.ReactNode
}) {
    return (
        <SharpMindHeader
            active="practice"
            onBrandClick={onOpenDashboard}
            onOpenLibrary={onBackToLibrary}
            onOpenPractice={onOpenDashboard}
            trailing={trailing}
        />
    )
}

function PracticeDashboard({
    state,
    setState,
    onBackToLibrary,
}: {
    state: PracticeState
    setState: React.Dispatch<React.SetStateAction<PracticeState>>
    onBackToLibrary: () => void
}) {
    const activeCase = getActiveCase(state)
    const activeAttempt = getActiveAttempt(state)
    const completedAttempts = state.attempts.filter((attempt) => attempt.status === 'completed')

    return (
        <main className="practice-dashboard">
            <PracticeHeader
                onBackToLibrary={onBackToLibrary}
                onOpenDashboard={() => setState((current) => openPracticeScreen(current, 'dashboard'))}
            />
            <section className="practice-dashboard__hero">
                <div>
                    <p className="practice-eyebrow">Практика</p>
                    <h1>Практика системного проектирования</h1>
                    <p>
                        Проходите инженерные кейсы, фиксируйте собственные решения и разбирайте
                        пробелы без готовой архитектуры перед глазами.
                    </p>
                </div>
                <button
                    className="primary-button"
                    type="button"
                    onClick={() => setState((current) => duplicateActiveCase(current))}
                >
                    <Copy aria-hidden="true" size={18} />
                    Создать свой кейс
                </button>
            </section>

            {activeAttempt?.status === 'in-progress' ? (
                <section className="practice-resume" aria-labelledby="resume-title">
                    <div className="practice-resume__copy">
                        <span className="practice-kicker">Текущая попытка</span>
                        <h2 id="resume-title">{activeCase.title}</h2>
                        <p>
                            Этап{' '}
                            {activeCase.stages.findIndex(
                                (stage) => stage.id === activeAttempt.currentStageId,
                            ) + 1}{' '}
                            из {activeCase.stages.length} · Учебный режим
                        </p>
                    </div>
                    <button
                        className="primary-button"
                        type="button"
                        onClick={() =>
                            setState((current) => openPracticeScreen(current, 'attempt'))
                        }
                    >
                        Продолжить попытку
                    </button>
                </section>
            ) : null}

            <div className="practice-dashboard__grid">
                <section className="practice-catalog" aria-labelledby="catalog-title">
                    <div className="section-heading">
                        <div>
                            <span className="practice-kicker">Маршрут: Backend system design</span>
                            <h2 id="catalog-title">Готовые кейсы</h2>
                        </div>
                        <span>1 кейс</span>
                    </div>
                    {state.cases
                        .filter((item) => !item.isCustom)
                        .map((practiceCase) => (
                            <article className="practice-case-row" key={practiceCase.id}>
                                <div>
                                    <h3>{practiceCase.title}</h3>
                                    <p>{practiceCase.summary}</p>
                                    <ul aria-label="Тренируемые области">
                                        {practiceCase.skills.slice(0, 4).map((skill) => (
                                            <li key={skill}>{skill}</li>
                                        ))}
                                    </ul>
                                </div>
                                <button
                                    className="ghost-button"
                                    type="button"
                                    onClick={() =>
                                        setState((current) =>
                                            openPracticeScreen(
                                                { ...current, activeCaseId: practiceCase.id },
                                                'case',
                                            ),
                                        )
                                    }
                                >
                                    Открыть кейс
                                    <ArrowUpRight aria-hidden="true" size={16} />
                                </button>
                            </article>
                        ))}
                </section>

                <section className="practice-history" aria-labelledby="history-title">
                    <div className="section-heading">
                        <div>
                            <span className="practice-kicker">Прогресс</span>
                            <h2 id="history-title">История попыток</h2>
                        </div>
                    </div>
                    <div className="practice-history__list">
                        {completedAttempts.map((attempt, index) => (
                            <button
                                type="button"
                                key={attempt.id}
                                onClick={() =>
                                    setState((current) => ({
                                        ...current,
                                        activeAttemptId: attempt.id,
                                        screen: 'debrief',
                                    }))
                                }
                            >
                                <span>Попытка {index + 1}</span>
                                <small>
                                    {attempt.mode === 'guided' ? 'Учебный режим' : 'Симуляция'} ·{' '}
                                    {formatTime(attempt.elapsedSeconds)}
                                </small>
                            </button>
                        ))}
                    </div>
                </section>
            </div>
        </main>
    )
}

function CaseDetails({
    state,
    setState,
    onBackToLibrary,
}: {
    state: PracticeState
    setState: React.Dispatch<React.SetStateAction<PracticeState>>
    onBackToLibrary: () => void
}) {
    const practiceCase = getActiveCase(state)

    return (
        <main className="practice-case-screen">
            <PracticeHeader
                onBackToLibrary={onBackToLibrary}
                onOpenDashboard={() => setState((current) => openPracticeScreen(current, 'dashboard'))}
            />
            <section className="practice-case-details">
                <button
                    className="back-button"
                    type="button"
                    onClick={() => setState((current) => openPracticeScreen(current, 'dashboard'))}
                >
                    <ArrowLeft aria-hidden="true" size={17} />
                    К практике
                </button>
                <div className="practice-case-details__hero">
                    <div>
                        <p className="practice-eyebrow">Backend system design · 10 этапов</p>
                        <h1>{practiceCase.title}</h1>
                        <p>{practiceCase.description}</p>
                    </div>
                    <div className="practice-case-details__meta">
                        <Clock aria-hidden="true" size={21} />
                        <strong>{practiceCase.durationMinutes} минут</strong>
                        <span>Рекомендуемая длительность симуляции</span>
                    </div>
                </div>
                <div className="practice-case-details__columns">
                    <section>
                        <span className="practice-kicker">Выберите режим</span>
                        <div className="practice-mode-list">
                            <button
                                type="button"
                                onClick={() => setState((current) => startAttempt(current, 'guided'))}
                            >
                                <BookOpen aria-hidden="true" size={22} />
                                <strong>Учебный</strong>
                                <span>Маршрут виден, этапы доступны в любом порядке.</span>
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    setState((current) => startAttempt(current, 'simulation'))
                                }
                            >
                                <Clock aria-hidden="true" size={22} />
                                <strong>Симуляция · 60 минут</strong>
                                <span>Без подсказок, рубрики и прошлых решений до разбора.</span>
                            </button>
                        </div>
                    </section>
                    <section>
                        <span className="practice-kicker">Ожидаемые артефакты</span>
                        <ul className="practice-artifact-expectations">
                            {practiceCase.expectedArtifacts.map((artifact) => (
                                <li key={artifact}>
                                    <FileText aria-hidden="true" size={18} />
                                    {artifact}
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
            </section>
        </main>
    )
}

function StageRoute({
    practiceCase,
    attempt,
    onSelect,
}: {
    practiceCase: PracticeCase
    attempt: PracticeAttempt
    onSelect: (stageId: string) => void
}) {
    return (
        <nav className="practice-route" aria-label="Этапы практики">
            {practiceCase.stages.map((stage, index) => {
                const work = attempt.stages[stage.id]
                const isActive = attempt.currentStageId === stage.id
                return (
                    <button
                        className={`${isActive ? 'is-active' : ''} ${
                            work.status === 'completed' ? 'is-completed' : ''
                        }`}
                        type="button"
                        key={stage.id}
                        aria-current={isActive ? 'step' : undefined}
                        onClick={() => onSelect(stage.id)}
                    >
                        <span className="practice-route__number">
                            {work.status === 'completed' ? (
                                <Check aria-hidden="true" size={14} weight="bold" />
                            ) : (
                                index + 1
                            )}
                        </span>
                        <span>{stage.shortTitle}</span>
                    </button>
                )
            })}
        </nav>
    )
}

function AttemptWorkspace({
    state,
    setState,
    onBackToLibrary,
}: {
    state: PracticeState
    setState: React.Dispatch<React.SetStateAction<PracticeState>>
    onBackToLibrary: () => void
}) {
    const practiceCase = getActiveCase(state)
    const attempt = getActiveAttempt(state)!
    const stage = getStage(practiceCase, attempt)
    const stageIndex = practiceCase.stages.findIndex((item) => item.id === stage.id)
    const work = attempt.stages[stage.id]
    const stageArtifacts = attempt.artifacts.filter((artifact) => artifact.stageId === stage.id)
    const [showArtifactForm, setShowArtifactForm] = useState(false)
    const [artifactTitle, setArtifactTitle] = useState('')
    const [artifactKind, setArtifactKind] = useState<ArtifactKind>('link')
    const [artifactLocation, setArtifactLocation] = useState('')
    const displaySeconds =
        attempt.mode === 'simulation'
            ? practiceCase.durationMinutes * 60 - attempt.elapsedSeconds
            : attempt.elapsedSeconds

    const submitArtifact = () => {
        if (!artifactTitle.trim() || !artifactLocation.trim()) {
            return
        }
        setState((current) =>
            addArtifact(current, {
                title: artifactTitle.trim(),
                kind: artifactKind,
                location: artifactLocation.trim(),
            }),
        )
        setArtifactTitle('')
        setArtifactLocation('')
        setShowArtifactForm(false)
    }

    return (
        <main className="practice-attempt">
            <PracticeHeader
                onBackToLibrary={onBackToLibrary}
                onOpenDashboard={() => setState((current) => openPracticeScreen(current, 'dashboard'))}
                trailing={
                    <>
                        <span className="practice-mode-label">
                            {attempt.mode === 'simulation'
                                ? 'Симуляция · 60 минут'
                                : 'Учебный режим'}
                        </span>
                        <span className="practice-timer">
                            <Clock aria-hidden="true" size={17} />
                            {formatTime(displaySeconds)}
                        </span>
                        <button
                            className="practice-exit"
                            type="button"
                            onClick={() => setState((current) => finishAttempt(current))}
                        >
                            Завершить попытку
                        </button>
                    </>
                }
            />
            <StageRoute
                practiceCase={practiceCase}
                attempt={attempt}
                onSelect={(stageId) =>
                    setState((current) => selectPracticeStage(current, stageId))
                }
            />
            <div className="practice-attempt__progress">
                {stageIndex + 1} из {practiceCase.stages.length}
            </div>

            <div className="practice-attempt__body">
                <aside className="practice-stage-context">
                    <div>
                        <span className="practice-kicker">
                            ЭТАП {stageIndex + 1} ИЗ {practiceCase.stages.length}
                        </span>
                        <h2>{stage.title}</h2>
                        <p>{stage.prompt}</p>
                    </div>

                    {attempt.mode === 'guided' ? (
                        <section className="practice-stage-context__result">
                            <span className="practice-kicker">РЕЗУЛЬТАТ ЭТАПА</span>
                            <p>{stage.expectedResult}</p>
                        </section>
                    ) : null}

                    {stage.interviewerAnswers && attempt.mode === 'guided' ? (
                        <section className="practice-interviewer">
                            {work.interviewerAnswersRevealed ? (
                                <>
                                    <span className="practice-kicker">ОТВЕТЫ ИНТЕРВЬЮЕРА</span>
                                    <ul>
                                        {stage.interviewerAnswers.map((answer) => (
                                            <li key={answer}>{answer}</li>
                                        ))}
                                    </ul>
                                </>
                            ) : (
                                <button
                                    className="ghost-button"
                                    type="button"
                                    onClick={() =>
                                        setState((current) => revealInterviewerAnswers(current))
                                    }
                                >
                                    Открыть ответы после вопросов
                                </button>
                            )}
                        </section>
                    ) : null}

                    <div className="practice-stage-context__lock">
                        <LockSimple aria-hidden="true" size={18} />
                        <span>
                            {attempt.mode === 'simulation'
                                ? 'Разбор откроется после попытки.'
                                : 'Критерии станут доступны после завершения этапа.'}
                            </span>
                    </div>
                    <button
                        className="back-button practice-stage-context__back"
                        type="button"
                        disabled={stageIndex === 0}
                        onClick={() =>
                            setState((current) =>
                                selectPracticeStage(
                                    current,
                                    practiceCase.stages[stageIndex - 1]?.id ?? stage.id,
                                ),
                            )
                        }
                    >
                        <ArrowLeft aria-hidden="true" size={17} />
                        Назад
                    </button>
                </aside>

                <section className="practice-editor-area">
                    <div className="practice-editor-area__heading">
                        <span className="practice-kicker">КЕЙС</span>
                        <h1>{practiceCase.title}</h1>
                    </div>
                    <div className="practice-editor">
                        <div className="practice-editor__toolbar" aria-label="Форматирование">
                            <button type="button" aria-label="Отменить">
                                <ArrowCounterClockwise aria-hidden="true" size={17} />
                            </button>
                            <button type="button" aria-label="Повторить">
                                <ArrowClockwise aria-hidden="true" size={17} />
                            </button>
                            <span />
                            <button type="button">Заголовок 2</button>
                            <span />
                            <button type="button" aria-label="Полужирный"><strong>B</strong></button>
                            <button type="button" aria-label="Курсив"><em>I</em></button>
                            <button type="button" aria-label="Список">
                                <ListChecks aria-hidden="true" size={17} />
                            </button>
                            <button type="button" aria-label="Ссылка">
                                <LinkIcon aria-hidden="true" size={17} />
                            </button>
                        </div>
                        <textarea
                            aria-label="Рабочий документ этапа"
                            value={work.notes}
                            placeholder={
                                stage.id === 'problem-boundaries'
                                    ? 'Сначала запишите вопросы интервьюеру…'
                                    : 'Фиксируйте решения, аргументы, допущения и открытые вопросы…'
                            }
                            onChange={(event) =>
                                setState((current) =>
                                    updateStageNotes(current, event.target.value),
                                )
                            }
                        />
                    </div>

                    <div className="practice-artifact-strip">
                        {stageArtifacts.map((artifact) => (
                            <div className="practice-artifact-row" key={artifact.id}>
                                {artifact.kind === 'link' ? (
                                    <LinkIcon aria-hidden="true" size={18} />
                                ) : (
                                    <FileImage aria-hidden="true" size={18} />
                                )}
                                <strong>
                                    {artifact.title} — {artifact.kind === 'link' ? 'ссылка' : 'снимок'}
                                </strong>
                                <span>{artifact.location}</span>
                                <button type="button">Открыть</button>
                            </div>
                        ))}
                        {showArtifactForm ? (
                            <div className="practice-artifact-form">
                                <input
                                    aria-label="Название артефакта"
                                    value={artifactTitle}
                                    placeholder="Название артефакта"
                                    onChange={(event) => setArtifactTitle(event.target.value)}
                                />
                                <select
                                    aria-label="Тип артефакта"
                                    value={artifactKind}
                                    onChange={(event) =>
                                        setArtifactKind(event.target.value as ArtifactKind)
                                    }
                                >
                                    <option value="link">Ссылка</option>
                                    <option value="snapshot">Снимок</option>
                                </select>
                                {artifactKind === 'link' ? (
                                    <input
                                        aria-label="URL артефакта"
                                        type="url"
                                        value={artifactLocation}
                                        placeholder="https://…"
                                        onChange={(event) => setArtifactLocation(event.target.value)}
                                    />
                                ) : (
                                    <input
                                        aria-label="Файл снимка"
                                        type="file"
                                        accept="image/*"
                                        onChange={(event) =>
                                            setArtifactLocation(event.target.files?.[0]?.name ?? '')
                                        }
                                    />
                                )}
                                <button className="primary-button primary-button--small" type="button" onClick={submitArtifact}>
                                    Добавить
                                </button>
                                <button className="icon-button" type="button" aria-label="Отменить" onClick={() => setShowArtifactForm(false)}>
                                    <X aria-hidden="true" size={16} />
                                </button>
                            </div>
                        ) : (
                            <button
                                className="practice-artifact-add"
                                type="button"
                                onClick={() => setShowArtifactForm(true)}
                            >
                                <Plus aria-hidden="true" size={17} />
                                Добавить артефакт
                            </button>
                        )}
                    </div>

                    <footer className="practice-editor-area__footer">
                        <button
                            className="primary-button"
                            type="button"
                            onClick={() =>
                                setState((current) => completeCurrentStage(current))
                            }
                        >
                            Завершить этап
                        </button>
                    </footer>
                </section>
            </div>
        </main>
    )
}

function RubricScreen({
    state,
    setState,
    onBackToLibrary,
}: {
    state: PracticeState
    setState: React.Dispatch<React.SetStateAction<PracticeState>>
    onBackToLibrary: () => void
}) {
    const practiceCase = getActiveCase(state)
    const attempt = getActiveAttempt(state)!
    const stage = getStage(practiceCase, attempt)
    const work = attempt.stages[stage.id]
    const evidenceOptions = [
        { id: 'stage-notes', label: 'Рабочий документ этапа' },
        ...attempt.artifacts
            .filter((artifact) => artifact.stageId === stage.id)
            .map((artifact) => ({ id: artifact.id, label: artifact.title })),
    ]

    return (
        <main className="practice-rubric">
            <PracticeHeader
                onBackToLibrary={onBackToLibrary}
                onOpenDashboard={() => setState((current) => openPracticeScreen(current, 'dashboard'))}
            />
            <section className="practice-rubric__content">
                <button
                    className="back-button"
                    type="button"
                    onClick={() => setState((current) => openPracticeScreen(current, 'attempt'))}
                >
                    <ArrowLeft aria-hidden="true" size={17} />
                    Вернуться к работе
                </button>
                <div className="practice-rubric__hero">
                    <span className="practice-kicker">Этап завершён</span>
                    <h1>Самопроверка этапа</h1>
                    <p>
                        {stage.title}. Выберите уровень по каждому критерию и привяжите своё
                        доказательство для уровня «Обосновал».
                    </p>
                </div>
                <div className="practice-rubric__list">
                    {stage.criteria.map((criterion) => {
                        const assessment = work.assessments[criterion.id]
                        return (
                            <article key={criterion.id}>
                                <div>
                                    <h2>{criterion.title}</h2>
                                    <p>{criterion.description}</p>
                                </div>
                                <div className="practice-rubric__controls">
                                    <div className="practice-levels" role="group" aria-label={`Оценка: ${criterion.title}`}>
                                        {(Object.keys(levelLabels) as CriterionLevel[]).map((level) => (
                                            <button
                                                className={assessment?.level === level ? 'is-active' : ''}
                                                type="button"
                                                key={level}
                                                onClick={() =>
                                                    setState((current) =>
                                                        setCriterionAssessment(
                                                            current,
                                                            criterion.id,
                                                            level,
                                                            level === 'justified'
                                                                ? assessment?.evidenceId ?? null
                                                                : null,
                                                        ),
                                                    )
                                                }
                                            >
                                                {levelLabels[level]}
                                            </button>
                                        ))}
                                    </div>
                                    <label>
                                        <span>Доказательство</span>
                                        <select
                                            value={assessment?.evidenceId ?? ''}
                                            onChange={(event) =>
                                                setState((current) =>
                                                    setCriterionAssessment(
                                                        current,
                                                        criterion.id,
                                                        assessment?.level ?? 'considered',
                                                        event.target.value || null,
                                                    ),
                                                )
                                            }
                                        >
                                            <option value="">Не выбрано</option>
                                            {evidenceOptions.map((evidence) => (
                                                <option value={evidence.id} key={evidence.id}>
                                                    {evidence.label}
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                </div>
                            </article>
                        )
                    })}
                </div>
                {state.assessmentError ? (
                    <p className="practice-form-error" role="alert">
                        {state.assessmentError}
                    </p>
                ) : null}
                <footer className="practice-rubric__footer">
                    <span>Рубрика проверяет полноту аргументации, а не совпадение с одним ответом.</span>
                    <button
                        className="primary-button"
                        type="button"
                        onClick={() => setState((current) => continueAfterRubric(current))}
                    >
                        Перейти к следующему этапу
                    </button>
                </footer>
            </section>
        </main>
    )
}

function DebriefScreen({
    state,
    setState,
    onBackToLibrary,
    onCreateNote,
    onCreateCard,
}: {
    state: PracticeState
    setState: React.Dispatch<React.SetStateAction<PracticeState>>
    onBackToLibrary: () => void
    onCreateNote: PracticeProps['onCreateNote']
    onCreateCard: PracticeProps['onCreateCard']
}) {
    const practiceCase = getActiveCase(state)
    const attempt = getActiveAttempt(state)!
    const allCriteria = practiceCase.stages.flatMap((stage) => stage.criteria)
    const assessments = Object.values(attempt.stages).flatMap((work) =>
        Object.values(work.assessments),
    )
    const justified = assessments.filter((assessment) => assessment.level === 'justified').length
    const considered = assessments.filter((assessment) => assessment.level === 'considered').length
    const missing = Math.max(0, allCriteria.length - justified - considered)
    const canCompare = getComparisonAttempts(state).length === 2
    const reflection = attempt.reflection

    return (
        <main className="practice-debrief">
            <PracticeHeader
                onBackToLibrary={onBackToLibrary}
                onOpenDashboard={() => setState((current) => openPracticeScreen(current, 'dashboard'))}
            />
            <section className="practice-debrief__content">
                <div className="practice-debrief__hero">
                    <div>
                        <span className="practice-kicker">Попытка завершена</span>
                        <h1>Разбор попытки</h1>
                        <p>{practiceCase.title}</p>
                    </div>
                    <div className="practice-debrief__time">
                        <Clock aria-hidden="true" size={19} />
                        <strong>{formatTime(attempt.elapsedSeconds)}</strong>
                        <span>{attempt.mode === 'guided' ? 'Учебный режим' : 'Симуляция'}</span>
                    </div>
                </div>

                <section className="practice-coverage" aria-labelledby="coverage-title">
                    <div className="section-heading">
                        <div>
                            <span className="practice-kicker">Покрытие рубрики</span>
                            <h2 id="coverage-title">Что подтверждено вашей работой</h2>
                        </div>
                    </div>
                    <div className="practice-coverage__rows">
                        <div><strong>{justified}</strong><span>обосновано доказательством</span></div>
                        <div><strong>{considered}</strong><span>рассмотрено без доказательства</span></div>
                        <div><strong>{missing}</strong><span>пока не рассмотрено</span></div>
                    </div>
                    <p>
                        Здесь нет итогового балла: цель разбора — увидеть пропуски и качество
                        аргументации.
                    </p>
                </section>

                <section className="practice-reflection" aria-labelledby="reflection-title">
                    <div>
                        <span className="practice-kicker">Рефлексия</span>
                        <h2 id="reflection-title">Что изменить в следующей попытке?</h2>
                        <p>Сформулируйте один конкретный навык или привычку проектирования.</p>
                    </div>
                    <textarea
                        value={reflection}
                        placeholder="Например: раньше фиксировать инварианты и только затем выбирать механизм блокировки…"
                        onChange={(event) =>
                            setState((current) => updateReflection(current, event.target.value))
                        }
                    />
                    <div className="practice-reflection__actions">
                        <button
                            className="ghost-button"
                            type="button"
                            onClick={() =>
                                onCreateNote(
                                    `Разбор: ${practiceCase.title}`,
                                    reflection || 'Зафиксировать выводы после попытки.',
                                )
                            }
                        >
                            <NotePencil aria-hidden="true" size={18} />
                            Создать заметку
                        </button>
                        <button
                            className="ghost-button"
                            type="button"
                            onClick={() =>
                                onCreateCard(
                                    'Что проверить раньше при проектировании конкурентного резерва?',
                                    reflection || 'Сначала сформулировать инварианты и границу транзакции.',
                                )
                            }
                        >
                            <ListChecks aria-hidden="true" size={18} />
                            Создать карточку
                        </button>
                    </div>
                </section>

                <footer className="practice-debrief__footer">
                    <button
                        className="back-button"
                        type="button"
                        onClick={() => setState((current) => openPracticeScreen(current, 'dashboard'))}
                    >
                        К практике
                    </button>
                    <div>
                        {canCompare ? (
                            <button
                                className="ghost-button"
                                type="button"
                                onClick={() =>
                                    setState((current) => openPracticeScreen(current, 'compare'))
                                }
                            >
                                Сравнить попытки
                            </button>
                        ) : null}
                        <button
                            className="primary-button"
                            type="button"
                            onClick={() =>
                                setState((current) => startAttempt(current, attempt.mode))
                            }
                        >
                            Пройти ещё раз
                        </button>
                    </div>
                </footer>
            </section>
        </main>
    )
}

function ComparisonScreen({
    state,
    setState,
    onBackToLibrary,
}: {
    state: PracticeState
    setState: React.Dispatch<React.SetStateAction<PracticeState>>
    onBackToLibrary: () => void
}) {
    const practiceCase = getActiveCase(state)
    const attempts = getComparisonAttempts(state)

    return (
        <main className="practice-comparison">
            <PracticeHeader
                onBackToLibrary={onBackToLibrary}
                onOpenDashboard={() => setState((current) => openPracticeScreen(current, 'dashboard'))}
            />
            <section className="practice-comparison__content">
                <button
                    className="back-button"
                    type="button"
                    onClick={() => setState((current) => openPracticeScreen(current, 'debrief'))}
                >
                    <ArrowLeft aria-hidden="true" size={17} />
                    К разбору
                </button>
                <div className="practice-comparison__hero">
                    <span className="practice-kicker">Рост между попытками</span>
                    <h1>Сравнение попыток</h1>
                    <p>{practiceCase.title}</p>
                </div>
                <div className="practice-comparison__grid">
                    {attempts.map((attempt, index) => (
                        <section key={attempt.id}>
                            <h2>Попытка {index + 1}</h2>
                            <p>{formatTime(attempt.elapsedSeconds)} · {attempt.mode === 'guided' ? 'Учебный режим' : 'Симуляция'}</p>
                            <div>
                                {practiceCase.stages.map((stage) => {
                                    const work = attempt.stages[stage.id]
                                    const proven = Object.values(work.assessments).filter(
                                        (item) => item.level === 'justified',
                                    ).length
                                    return (
                                        <div className="practice-comparison__stage" key={stage.id}>
                                            <span>{stage.shortTitle}</span>
                                            <strong>{proven} доказательств</strong>
                                        </div>
                                    )
                                })}
                            </div>
                        </section>
                    ))}
                </div>
            </section>
        </main>
    )
}

function CaseBuilder({
    state,
    setState,
    onBackToLibrary,
}: {
    state: PracticeState
    setState: React.Dispatch<React.SetStateAction<PracticeState>>
    onBackToLibrary: () => void
}) {
    const practiceCase = getActiveCase(state)

    return (
        <main className="practice-builder">
            <PracticeHeader
                onBackToLibrary={onBackToLibrary}
                onOpenDashboard={() => setState((current) => openPracticeScreen(current, 'dashboard'))}
            />
            <section className="practice-builder__content">
                <button
                    className="back-button"
                    type="button"
                    onClick={() => setState((current) => openPracticeScreen(current, 'dashboard'))}
                >
                    <ArrowLeft aria-hidden="true" size={17} />
                    Отменить
                </button>
                <div className="practice-builder__hero">
                    <span className="practice-kicker">Копия готового шаблона</span>
                    <h1>Настройка собственного кейса</h1>
                    <p>Измените постановку и порядок этапов, не затрагивая исходный кейс.</p>
                </div>
                <div className="practice-builder__form">
                    <label>
                        <span>Название</span>
                        <input
                            value={practiceCase.title}
                            onChange={(event) =>
                                setState((current) =>
                                    updateActiveCaseDetails(current, {
                                        title: event.target.value,
                                        summary: getActiveCase(current).summary,
                                    }),
                                )
                            }
                        />
                    </label>
                    <label>
                        <span>Краткая постановка</span>
                        <textarea
                            value={practiceCase.summary}
                            onChange={(event) =>
                                setState((current) =>
                                    updateActiveCaseDetails(current, {
                                        title: getActiveCase(current).title,
                                        summary: event.target.value,
                                    }),
                                )
                            }
                        />
                    </label>
                </div>
                <section className="practice-builder__stages">
                    <div className="section-heading">
                        <div>
                            <span className="practice-kicker">Гибридный маршрут</span>
                            <h2>Порядок этапов</h2>
                        </div>
                    </div>
                    {practiceCase.stages.map((stage, index) => (
                        <div key={stage.id}>
                            <span>{index + 1}</span>
                            <strong>{stage.title}</strong>
                            <small>{stage.criteria.length} критерия</small>
                            <button
                                className="icon-button"
                                type="button"
                                aria-label={`Переместить вверх: ${stage.title}`}
                                disabled={index === 0}
                                onClick={() =>
                                    setState((current) => moveCaseStage(current, stage.id, 'up'))
                                }
                            >
                                <ArrowUp aria-hidden="true" size={16} />
                            </button>
                            <button
                                className="icon-button"
                                type="button"
                                aria-label={`Переместить вниз: ${stage.title}`}
                                disabled={index === practiceCase.stages.length - 1}
                                onClick={() =>
                                    setState((current) => moveCaseStage(current, stage.id, 'down'))
                                }
                            >
                                <ArrowDown aria-hidden="true" size={16} />
                            </button>
                        </div>
                    ))}
                </section>
                <footer className="practice-builder__footer">
                    <button
                        className="primary-button"
                        type="button"
                        onClick={() => setState((current) => openPracticeScreen(current, 'case'))}
                    >
                        Сохранить кейс
                    </button>
                </footer>
            </section>
        </main>
    )
}

export default function Practice({
    initialState = createInitialPracticeState(),
    onBackToLibrary,
    onCreateNote,
    onCreateCard,
}: PracticeProps) {
    const [state, setState] = useState(initialState)
    const activeAttempt = getActiveAttempt(state)

    useEffect(() => {
        if (state.screen !== 'attempt' || activeAttempt?.status !== 'in-progress') {
            return
        }
        const timer = window.setInterval(() => setState((current) => tickAttemptTime(current)), 1000)
        return () => window.clearInterval(timer)
    }, [state.screen, activeAttempt?.status])

    const screen = useMemo(() => {
        switch (state.screen) {
            case 'case':
                return <CaseDetails state={state} setState={setState} onBackToLibrary={onBackToLibrary} />
            case 'attempt':
                return <AttemptWorkspace state={state} setState={setState} onBackToLibrary={onBackToLibrary} />
            case 'rubric':
                return <RubricScreen state={state} setState={setState} onBackToLibrary={onBackToLibrary} />
            case 'debrief':
                return (
                    <DebriefScreen
                        state={state}
                        setState={setState}
                        onBackToLibrary={onBackToLibrary}
                        onCreateNote={onCreateNote}
                        onCreateCard={onCreateCard}
                    />
                )
            case 'compare':
                return <ComparisonScreen state={state} setState={setState} onBackToLibrary={onBackToLibrary} />
            case 'builder':
                return <CaseBuilder state={state} setState={setState} onBackToLibrary={onBackToLibrary} />
            default:
                return <PracticeDashboard state={state} setState={setState} onBackToLibrary={onBackToLibrary} />
        }
    }, [state, onBackToLibrary, onCreateNote, onCreateCard])

    return screen
}
