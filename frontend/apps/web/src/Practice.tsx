import { useEffect, useMemo, useState } from 'react'
import {
    ArrowDown,
    ArrowClockwise,
    ArrowCounterClockwise,
    ArrowLeft,
    ArrowUp,
    ArrowUpRight,
    BookOpen,
    CaretDown,
    CheckCircle,
    Check,
    Circle,
    Clock,
    Copy,
    DotsSixVertical,
    DotsThree,
    Eye,
    FileImage,
    FileText,
    Link as LinkIcon,
    ListChecks,
    LockSimple,
    NotePencil,
    Plus,
    Trash,
    WarningCircle,
    X,
} from '@phosphor-icons/react'
import {
    addArtifact,
    addCaseCriterion,
    addCaseInterviewerAnswer,
    addCaseStage,
    completeCurrentStage,
    continueAfterRubric,
    createBlankCase,
    createInitialPracticeState,
    duplicateActiveCase,
    duplicateCaseCriterion,
    duplicateCaseInterviewerAnswer,
    duplicateCaseStage,
    editActiveCase,
    finishAttempt,
    getActiveAttempt,
    getActiveCase,
    getComparisonAttempts,
    getCaseStageDefinitionStatus,
    markActiveCaseReady,
    moveCaseCriterion,
    moveCaseInterviewerAnswer,
    moveCaseStage,
    openCaseCreationChooser,
    openPracticeScreen,
    previewActiveCase,
    removeCaseCriterion,
    removeCaseInterviewerAnswer,
    removeCaseStage,
    reorderCaseCriterion,
    reorderCaseInterviewerAnswer,
    reorderCaseStage,
    revealInterviewerAnswers,
    resumeActiveAttempt,
    selectAttemptForDebrief,
    selectPracticeStage,
    setCriterionAssessment,
    startAttempt,
    tickAttemptTime,
    undoLastBuilderChange,
    updateActiveCaseDetails,
    updateActiveCaseStage,
    updateCaseCriterion,
    updateCaseInterviewerAnswer,
    updateReflection,
    updateStageNotes,
    validateCaseDefinition,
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
    const activeAttempt = getActiveAttempt(state)
    const attemptCase = activeAttempt
        ? state.cases.find((item) => item.id === activeAttempt.caseId) ?? null
        : null
    const completedAttempts = state.attempts.filter((attempt) => attempt.status === 'completed')
    const customCases = state.cases.filter((item) => item.isCustom)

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
                    onClick={() => setState((current) => openCaseCreationChooser(current))}
                >
                    <Copy aria-hidden="true" size={18} />
                    Создать свой кейс
                </button>
            </section>

            {activeAttempt?.status === 'in-progress' && attemptCase ? (
                <section className="practice-resume" aria-labelledby="resume-title">
                    <div className="practice-resume__copy">
                        <span className="practice-kicker">Текущая попытка</span>
                        <h2 id="resume-title">{attemptCase.title}</h2>
                        <p>
                            Этап{' '}
                            {attemptCase.stages.findIndex(
                                (stage) => stage.id === activeAttempt.currentStageId,
                            ) + 1}{' '}
                            из {attemptCase.stages.length} · Учебный режим
                        </p>
                    </div>
                    <button
                        className="primary-button"
                        type="button"
                        onClick={() =>
                            setState((current) => resumeActiveAttempt(current))
                        }
                    >
                        Продолжить попытку
                    </button>
                </section>
            ) : null}

            {customCases.length > 0 ? (
                <section className="practice-my-cases" aria-labelledby="my-cases-title">
                    <div className="section-heading">
                        <div>
                            <span className="practice-kicker">Личная коллекция</span>
                            <h2 id="my-cases-title">Мои кейсы</h2>
                        </div>
                        <span>{customCases.length} кейс</span>
                    </div>
                    <div className="practice-my-cases__grid">
                        {customCases.map((practiceCase) => (
                            <article key={practiceCase.id}>
                                <div className="practice-my-cases__meta">
                                    <span className={`practice-case-status is-${practiceCase.lifecycleStatus}`}>
                                        {practiceCase.lifecycleStatus === 'draft' ? 'Черновик' : 'Готов'}
                                    </span>
                                    <small>{practiceCase.stages.length} этапов · {practiceCase.durationMinutes} минут</small>
                                </div>
                                <h3>{practiceCase.title || 'Без названия'}</h3>
                                <p>{practiceCase.summary || 'Постановка пока не заполнена.'}</p>
                                <button
                                    className="ghost-button"
                                    type="button"
                                    onClick={() =>
                                        setState((current) => ({
                                            ...current,
                                            activeCaseId: practiceCase.id,
                                            activeBuilderStageId: practiceCase.stages[0]?.id ?? null,
                                            screen:
                                                practiceCase.lifecycleStatus === 'draft'
                                                    ? 'builder'
                                                    : 'case',
                                        }))
                                    }
                                >
                                    {practiceCase.lifecycleStatus === 'draft'
                                        ? 'Продолжить редактирование'
                                        : 'Открыть кейс'}
                                    <ArrowUpRight aria-hidden="true" size={16} />
                                </button>
                            </article>
                        ))}
                    </div>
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
                                    setState((current) =>
                                        selectAttemptForDebrief(current, attempt.id),
                                    )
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

function CaseCreationChooser({
    state,
    setState,
    onBackToLibrary,
}: {
    state: PracticeState
    setState: React.Dispatch<React.SetStateAction<PracticeState>>
    onBackToLibrary: () => void
}) {
    const templates = state.cases.filter((item) => !item.isCustom)

    return (
        <main className="practice-case-create">
            <PracticeHeader
                onBackToLibrary={onBackToLibrary}
                onOpenDashboard={() => setState((current) => openPracticeScreen(current, 'dashboard'))}
            />
            <section className="practice-case-create__content">
                <button
                    className="back-button"
                    type="button"
                    onClick={() => setState((current) => openPracticeScreen(current, 'dashboard'))}
                >
                    <ArrowLeft aria-hidden="true" size={17} />
                    К практике
                </button>
                <div className="practice-case-create__hero">
                    <span className="practice-kicker">Новый кейс</span>
                    <h1>Как начать свой кейс?</h1>
                    <p>Создайте структуру самостоятельно или возьмите готовый маршрут за основу.</p>
                </div>
                <div className="practice-case-create__options">
                    <button
                        className="practice-case-create__blank"
                        type="button"
                        onClick={() => setState((current) => createBlankCase(current))}
                    >
                        <span><Plus aria-hidden="true" size={24} /></span>
                        <strong>Создать с нуля</strong>
                        <small>Пустые настройки и собственный порядок этапов.</small>
                    </button>
                    <section className="practice-case-create__templates">
                        <div>
                            <span><Copy aria-hidden="true" size={21} /></span>
                            <div>
                                <strong>Взять готовый кейс за основу</strong>
                                <small>Исходный шаблон останется неизменным.</small>
                            </div>
                        </div>
                        {templates.map((template) => (
                            <button
                                type="button"
                                key={template.id}
                                onClick={() =>
                                    setState((current) =>
                                        duplicateActiveCase({ ...current, activeCaseId: template.id }),
                                    )
                                }
                            >
                                <div>
                                    <strong>{template.title}</strong>
                                    <small>{template.stages.length} этапов · {template.durationMinutes} минут</small>
                                </div>
                                <ArrowUpRight aria-hidden="true" size={17} />
                            </button>
                        ))}
                    </section>
                </div>
            </section>
        </main>
    )
}

function CaseDetails({
    state,
    setState,
    onBackToLibrary,
    preview = false,
}: {
    state: PracticeState
    setState: React.Dispatch<React.SetStateAction<PracticeState>>
    onBackToLibrary: () => void
    preview?: boolean
}) {
    const practiceCase = getActiveCase(state)

    return (
        <main className="practice-case-screen">
            <PracticeHeader
                onBackToLibrary={onBackToLibrary}
                onOpenDashboard={() => setState((current) => openPracticeScreen(current, 'dashboard'))}
            />
            <section className="practice-case-details">
                <div className="practice-case-details__actions">
                    <button
                        className="back-button"
                        type="button"
                        onClick={() =>
                            setState((current) =>
                                openPracticeScreen(current, preview ? 'builder' : 'dashboard'),
                            )
                        }
                    >
                        <ArrowLeft aria-hidden="true" size={17} />
                        {preview ? 'Вернуться в редактор' : 'К практике'}
                    </button>
                    {!preview && practiceCase.isCustom ? (
                        <button
                            className="ghost-button"
                            type="button"
                            onClick={() => setState((current) => editActiveCase(current))}
                        >
                            Редактировать кейс
                        </button>
                    ) : null}
                </div>
                <div className="practice-case-details__hero">
                    <div>
                        <p className="practice-eyebrow">
                            {preview ? 'Предпросмотр кейса' : 'Backend system design'} · {practiceCase.stages.length} этапов
                        </p>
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
                    {preview ? (
                        <section>
                            <span className="practice-kicker">Маршрут</span>
                            <ol className="practice-case-preview__stages">
                                {practiceCase.stages.map((stage) => (
                                    <li key={stage.id}>{stage.title || 'Новый этап'}</li>
                                ))}
                            </ol>
                        </section>
                    ) : (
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
                    )}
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

function BuilderStageStatus({ status }: { status: 'empty' | 'incomplete' | 'complete' }) {
    if (status === 'complete') {
        return (
            <span className="practice-builder-status is-complete" role="img" aria-label="Этап готов" title="Этап готов">
                <CheckCircle aria-hidden="true" size={20} weight="bold" />
            </span>
        )
    }
    if (status === 'incomplete') {
        return (
            <span className="practice-builder-status is-incomplete" role="img" aria-label="В этапе есть пробелы" title="В этапе есть пробелы">
                <WarningCircle aria-hidden="true" size={20} weight="bold" />
            </span>
        )
    }
    return (
        <span className="practice-builder-status is-empty" role="img" aria-label="Этап пустой" title="Этап пустой">
            <Circle aria-hidden="true" size={18} weight="bold" />
        </span>
    )
}

function BuilderTagField({
    id,
    label,
    values,
    placeholder,
    invalid,
    onChange,
}: {
    id: string
    label: string
    values: string[]
    placeholder: string
    invalid: boolean
    onChange: (values: string[]) => void
}) {
    const [input, setInput] = useState('')
    const addValue = () => {
        const value = input.trim()
        if (!value || values.includes(value)) {
            setInput('')
            return
        }
        onChange([...values, value])
        setInput('')
    }

    return (
        <label className="practice-builder-field practice-builder-tags" htmlFor={id}>
            <span>{label}</span>
            <div className={invalid ? 'is-invalid' : ''}>
                {values.map((value) => (
                    <span className="practice-builder-tags__item" key={value}>
                        {value}
                        <button
                            type="button"
                            aria-label={`Удалить ${value}`}
                            onClick={() => onChange(values.filter((item) => item !== value))}
                        >
                            <X aria-hidden="true" size={12} />
                        </button>
                    </span>
                ))}
                <input
                    id={id}
                    value={input}
                    placeholder={values.length === 0 ? placeholder : 'Добавить ещё'}
                    aria-invalid={invalid || undefined}
                    onChange={(event) => setInput(event.target.value)}
                    onBlur={addValue}
                    onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ',') {
                            event.preventDefault()
                            addValue()
                        }
                    }}
                />
            </div>
            <small>Введите значение и нажмите Enter.</small>
        </label>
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
    const validation = useMemo(() => validateCaseDefinition(practiceCase), [practiceCase])
    const selectedStage = practiceCase.stages.find(
        (stage) => stage.id === state.activeBuilderStageId,
    )
    const [openStageMenuId, setOpenStageMenuId] = useState<string | null>(null)
    const [draggedStageId, setDraggedStageId] = useState<string | null>(null)
    const [draggedCriterionId, setDraggedCriterionId] = useState<string | null>(null)
    const [draggedAnswerIndex, setDraggedAnswerIndex] = useState<number | null>(null)

    const hasIssue = (fieldId: string) =>
        state.builderValidation?.issues.some((issue) => issue.fieldId === fieldId) ?? false

    const makeReady = () => {
        const result = validateCaseDefinition(practiceCase)
        setState((current) => markActiveCaseReady(current))
        if (!result.valid && result.issues[0]) {
            window.requestAnimationFrame(() => document.getElementById(result.issues[0].fieldId)?.focus())
        }
    }

    return (
        <main className="practice-builder">
            <PracticeHeader
                onBackToLibrary={onBackToLibrary}
                onOpenDashboard={() => setState((current) => openPracticeScreen(current, 'dashboard'))}
            />
            <header className="practice-builder__commandbar">
                <div className="practice-builder__breadcrumbs">
                    <button type="button" onClick={() => setState((current) => openPracticeScreen(current, 'dashboard'))}>Практика</button>
                    <span>/</span>
                    <span>Мои кейсы</span>
                </div>
                <input
                    aria-label="Название редактируемого кейса"
                    value={practiceCase.title}
                    placeholder="Без названия"
                    onChange={(event) =>
                        setState((current) => updateActiveCaseDetails(current, { title: event.target.value }))
                    }
                />
                <span className="practice-case-status is-draft">Черновик</span>
                <span className="practice-builder__save" role="status">
                    <Check aria-hidden="true" size={16} />
                    Сохранено
                </span>
                <button className="ghost-button" type="button" onClick={() => setState((current) => previewActiveCase(current))}>
                    <Eye aria-hidden="true" size={18} />
                    Предпросмотр
                </button>
                <button className="primary-button" type="button" onClick={makeReady}>
                    <Check aria-hidden="true" size={18} />
                    Сделать готовым
                </button>
            </header>

            <div className="practice-builder__shell">
                <aside className="practice-builder__outline">
                    <section>
                        <span className="practice-kicker">Общие данные</span>
                        <button
                            className={`practice-builder__general ${selectedStage ? '' : 'is-active'}`}
                            type="button"
                            onClick={() => setState((current) => ({ ...current, activeBuilderStageId: null }))}
                        >
                            <FileText aria-hidden="true" size={19} />
                            <span>Настройки кейса</span>
                            <CaretDown aria-hidden="true" size={16} />
                        </button>
                    </section>

                    <section className="practice-builder__stage-list">
                        <span className="practice-kicker">Порядок этапов</span>
                        {practiceCase.stages.map((stage, index) => {
                            const status = getCaseStageDefinitionStatus(stage)
                            const isActive = selectedStage?.id === stage.id
                            return (
                                <div
                                    className={`practice-builder__stage-row ${isActive ? 'is-active' : ''}`}
                                    draggable
                                    key={stage.id}
                                    onDragStart={() => setDraggedStageId(stage.id)}
                                    onDragEnd={() => setDraggedStageId(null)}
                                    onDragOver={(event) => event.preventDefault()}
                                    onDrop={() => {
                                        if (draggedStageId) {
                                            setState((current) => reorderCaseStage(current, draggedStageId, stage.id))
                                        }
                                        setDraggedStageId(null)
                                    }}
                                >
                                    <span className="practice-builder__drag" aria-hidden="true"><DotsSixVertical size={17} /></span>
                                    <button
                                        className="practice-builder__stage-select"
                                        type="button"
                                        onClick={() => setState((current) => ({ ...current, activeBuilderStageId: stage.id }))}
                                    >
                                        <span>{index + 1}</span>
                                        <strong>{stage.shortTitle || stage.title || 'Новый этап'}</strong>
                                    </button>
                                    <BuilderStageStatus status={status} />
                                    <button
                                        className="practice-builder__stage-menu-button"
                                        type="button"
                                        aria-label={`Действия этапа: ${stage.title || 'Новый этап'}`}
                                        aria-expanded={openStageMenuId === stage.id}
                                        onClick={() => setOpenStageMenuId((current) => current === stage.id ? null : stage.id)}
                                    >
                                        <DotsThree aria-hidden="true" size={19} weight="bold" />
                                    </button>
                                    {openStageMenuId === stage.id ? (
                                        <div className="practice-builder__stage-menu">
                                            <button type="button" disabled={index === 0} onClick={() => { setState((current) => moveCaseStage(current, stage.id, 'up')); setOpenStageMenuId(null) }}>
                                                <ArrowUp aria-hidden="true" size={15} /> Выше
                                            </button>
                                            <button type="button" disabled={index === practiceCase.stages.length - 1} onClick={() => { setState((current) => moveCaseStage(current, stage.id, 'down')); setOpenStageMenuId(null) }}>
                                                <ArrowDown aria-hidden="true" size={15} /> Ниже
                                            </button>
                                            <button type="button" onClick={() => { setState((current) => duplicateCaseStage(current, stage.id)); setOpenStageMenuId(null) }}>
                                                <Copy aria-hidden="true" size={15} /> Дублировать
                                            </button>
                                            <button className="is-danger" type="button" onClick={() => { setState((current) => removeCaseStage(current, stage.id)); setOpenStageMenuId(null) }}>
                                                <Trash aria-hidden="true" size={15} /> Удалить
                                            </button>
                                        </div>
                                    ) : null}
                                </div>
                            )
                        })}
                        <button className="practice-builder__add-stage" type="button" onClick={() => setState((current) => addCaseStage(current))}>
                            <Plus aria-hidden="true" size={18} />
                            Новый этап
                        </button>
                    </section>

                    <section className="practice-builder__readiness">
                        <span className="practice-kicker">Готовность кейса</span>
                        <div>
                            <strong>{validation.completionPercentage}%</strong>
                            <progress value={validation.completionPercentage} max={100} aria-label={`Готовность кейса ${validation.completionPercentage}%`} />
                        </div>
                        <p>
                            {validation.valid
                                ? 'Все обязательные поля заполнены.'
                                : `Осталось заполнить: ${validation.issues.length}.`}
                        </p>
                        {state.builderValidation && !state.builderValidation.valid ? (
                            <ul>
                                {state.builderValidation.issues.map((issue) => (
                                    <li key={issue.fieldId}>{issue.message}</li>
                                ))}
                            </ul>
                        ) : null}
                    </section>
                </aside>

                <section className="practice-builder__workspace">
                    {selectedStage ? (
                        <div className="practice-builder__stage-editor">
                            <div className="practice-builder__workspace-heading">
                                <span className="practice-kicker">Этап {practiceCase.stages.findIndex((stage) => stage.id === selectedStage.id) + 1} из {practiceCase.stages.length}</span>
                                <h1>{selectedStage.title || 'Новый этап'}</h1>
                            </div>
                            <label className="practice-builder-field" htmlFor={`stage-${selectedStage.id}-short-title`}>
                                <span>Короткое название</span>
                                <input
                                    id={`stage-${selectedStage.id}-short-title`}
                                    value={selectedStage.shortTitle}
                                    aria-invalid={hasIssue(`stage-${selectedStage.id}-short-title`) || undefined}
                                    onChange={(event) => setState((current) => updateActiveCaseStage(current, selectedStage.id, { shortTitle: event.target.value }))}
                                />
                            </label>
                            <label className="practice-builder-field" htmlFor={`stage-${selectedStage.id}-title`}>
                                <span>Полное название</span>
                                <input
                                    id={`stage-${selectedStage.id}-title`}
                                    value={selectedStage.title}
                                    aria-invalid={hasIssue(`stage-${selectedStage.id}-title`) || undefined}
                                    onChange={(event) => setState((current) => updateActiveCaseStage(current, selectedStage.id, { title: event.target.value }))}
                                />
                            </label>
                            <label className="practice-builder-field" htmlFor={`stage-${selectedStage.id}-prompt`}>
                                <span>Задание</span>
                                <textarea
                                    id={`stage-${selectedStage.id}-prompt`}
                                    value={selectedStage.prompt}
                                    aria-invalid={hasIssue(`stage-${selectedStage.id}-prompt`) || undefined}
                                    onChange={(event) => setState((current) => updateActiveCaseStage(current, selectedStage.id, { prompt: event.target.value }))}
                                />
                            </label>
                            <label className="practice-builder-field" htmlFor={`stage-${selectedStage.id}-expected-result`}>
                                <span>Ожидаемый результат</span>
                                <textarea
                                    id={`stage-${selectedStage.id}-expected-result`}
                                    value={selectedStage.expectedResult}
                                    aria-invalid={hasIssue(`stage-${selectedStage.id}-expected-result`) || undefined}
                                    onChange={(event) => setState((current) => updateActiveCaseStage(current, selectedStage.id, { expectedResult: event.target.value }))}
                                />
                            </label>

                            <section
                                className="practice-builder-repeatable"
                                id={`stage-${selectedStage.id}-criteria`}
                                tabIndex={-1}
                                aria-invalid={hasIssue(`stage-${selectedStage.id}-criteria`) || undefined}
                            >
                                <div className="practice-builder-repeatable__heading">
                                    <h2>Критерии самопроверки <span>· {selectedStage.criteria.length}</span></h2>
                                </div>
                                {selectedStage.criteria.map((criterion, index) => (
                                    <article
                                        draggable
                                        key={criterion.id}
                                        onDragStart={() => setDraggedCriterionId(criterion.id)}
                                        onDragEnd={() => setDraggedCriterionId(null)}
                                        onDragOver={(event) => event.preventDefault()}
                                        onDrop={() => {
                                            if (draggedCriterionId) {
                                                setState((current) => reorderCaseCriterion(current, selectedStage.id, draggedCriterionId, criterion.id))
                                            }
                                            setDraggedCriterionId(null)
                                        }}
                                    >
                                        <span className="practice-builder__drag" aria-hidden="true"><DotsSixVertical size={17} /></span>
                                        <span className="practice-builder-repeatable__number">{index + 1}</span>
                                        <div>
                                            <input
                                                aria-label={`Название критерия ${index + 1}`}
                                                value={criterion.title}
                                                placeholder="Название критерия"
                                                onChange={(event) => setState((current) => updateCaseCriterion(current, selectedStage.id, criterion.id, { title: event.target.value }))}
                                            />
                                            <textarea
                                                aria-label={`Описание критерия ${index + 1}`}
                                                value={criterion.description}
                                                placeholder="Что именно должно быть рассмотрено"
                                                onChange={(event) => setState((current) => updateCaseCriterion(current, selectedStage.id, criterion.id, { description: event.target.value }))}
                                            />
                                        </div>
                                        <div className="practice-builder-repeatable__actions">
                                            <button type="button" aria-label={`Переместить критерий ${index + 1} выше`} disabled={index === 0} onClick={() => setState((current) => moveCaseCriterion(current, selectedStage.id, criterion.id, 'up'))}><ArrowUp size={15} /></button>
                                            <button type="button" aria-label={`Переместить критерий ${index + 1} ниже`} disabled={index === selectedStage.criteria.length - 1} onClick={() => setState((current) => moveCaseCriterion(current, selectedStage.id, criterion.id, 'down'))}><ArrowDown size={15} /></button>
                                            <button type="button" aria-label={`Дублировать критерий ${index + 1}`} onClick={() => setState((current) => duplicateCaseCriterion(current, selectedStage.id, criterion.id))}><Copy size={16} /></button>
                                            <button type="button" aria-label={`Удалить критерий ${index + 1}`} onClick={() => setState((current) => removeCaseCriterion(current, selectedStage.id, criterion.id))}><Trash size={16} /></button>
                                        </div>
                                    </article>
                                ))}
                                <button className="practice-builder-repeatable__add" type="button" onClick={() => setState((current) => addCaseCriterion(current, selectedStage.id))}>
                                    <Plus aria-hidden="true" size={17} /> Добавить критерий
                                </button>
                            </section>

                            <section className="practice-builder-repeatable">
                                <div className="practice-builder-repeatable__heading">
                                    <h2>Ответы интервьюера <span>· {selectedStage.interviewerAnswers?.length ?? 0}</span></h2>
                                    <small>Необязательно. Откроются ученику после его вопросов.</small>
                                </div>
                                {(selectedStage.interviewerAnswers ?? []).map((answer, index) => (
                                    <article
                                        className="is-answer"
                                        draggable
                                        key={`${selectedStage.id}-answer-${index}`}
                                        onDragStart={() => setDraggedAnswerIndex(index)}
                                        onDragEnd={() => setDraggedAnswerIndex(null)}
                                        onDragOver={(event) => event.preventDefault()}
                                        onDrop={() => {
                                            if (draggedAnswerIndex !== null) {
                                                setState((current) => reorderCaseInterviewerAnswer(current, selectedStage.id, draggedAnswerIndex, index))
                                            }
                                            setDraggedAnswerIndex(null)
                                        }}
                                    >
                                        <span className="practice-builder__drag" aria-hidden="true"><DotsSixVertical size={17} /></span>
                                        <span className="practice-builder-repeatable__number">{index + 1}</span>
                                        <textarea
                                            aria-label={`Ответ интервьюера ${index + 1}`}
                                            value={answer}
                                            placeholder="Подготовленный ответ"
                                            onChange={(event) => setState((current) => updateCaseInterviewerAnswer(current, selectedStage.id, index, event.target.value))}
                                        />
                                        <div className="practice-builder-repeatable__actions">
                                            <button type="button" aria-label={`Переместить ответ ${index + 1} выше`} disabled={index === 0} onClick={() => setState((current) => moveCaseInterviewerAnswer(current, selectedStage.id, index, 'up'))}><ArrowUp size={15} /></button>
                                            <button type="button" aria-label={`Переместить ответ ${index + 1} ниже`} disabled={index === (selectedStage.interviewerAnswers?.length ?? 0) - 1} onClick={() => setState((current) => moveCaseInterviewerAnswer(current, selectedStage.id, index, 'down'))}><ArrowDown size={15} /></button>
                                            <button type="button" aria-label={`Дублировать ответ ${index + 1}`} onClick={() => setState((current) => duplicateCaseInterviewerAnswer(current, selectedStage.id, index))}><Copy size={16} /></button>
                                            <button type="button" aria-label={`Удалить ответ ${index + 1}`} onClick={() => setState((current) => removeCaseInterviewerAnswer(current, selectedStage.id, index))}><Trash size={16} /></button>
                                        </div>
                                    </article>
                                ))}
                                <button className="practice-builder-repeatable__add" type="button" onClick={() => setState((current) => addCaseInterviewerAnswer(current, selectedStage.id))}>
                                    <Plus aria-hidden="true" size={17} /> Добавить ответ
                                </button>
                            </section>
                        </div>
                    ) : (
                        <div className="practice-builder__general-editor">
                            <div className="practice-builder__workspace-heading">
                                <span className="practice-kicker">Общие данные</span>
                                <h1>Настройки кейса</h1>
                                <p>Опишите задачу так, чтобы пользователь мог начать проектирование без внешней инструкции.</p>
                            </div>
                            <label className="practice-builder-field" htmlFor="case-title">
                                <span>Название кейса</span>
                                <input id="case-title" value={practiceCase.title} aria-invalid={hasIssue('case-title') || undefined} placeholder="Например, сервис бронирования переговорных" onChange={(event) => setState((current) => updateActiveCaseDetails(current, { title: event.target.value }))} />
                            </label>
                            <label className="practice-builder-field" htmlFor="case-summary">
                                <span>Краткая постановка</span>
                                <textarea id="case-summary" value={practiceCase.summary} aria-invalid={hasIssue('case-summary') || undefined} placeholder="Одно предложение для карточки кейса" onChange={(event) => setState((current) => updateActiveCaseDetails(current, { summary: event.target.value }))} />
                            </label>
                            <label className="practice-builder-field" htmlFor="case-description">
                                <span>Полная постановка</span>
                                <textarea id="case-description" value={practiceCase.description} aria-invalid={hasIssue('case-description') || undefined} placeholder="Контекст бизнеса, задача и исходные условия" onChange={(event) => setState((current) => updateActiveCaseDetails(current, { description: event.target.value }))} />
                            </label>
                            <label className="practice-builder-field is-compact" htmlFor="case-duration">
                                <span>Длительность, минут</span>
                                <input id="case-duration" type="number" min={1} value={practiceCase.durationMinutes} aria-invalid={hasIssue('case-duration') || undefined} onChange={(event) => setState((current) => updateActiveCaseDetails(current, { durationMinutes: Number(event.target.value) }))} />
                            </label>
                            <BuilderTagField id="case-skills" label="Тренируемые области" values={practiceCase.skills} placeholder="Например, API" invalid={hasIssue('case-skills')} onChange={(skills) => setState((current) => updateActiveCaseDetails(current, { skills }))} />
                            <BuilderTagField id="case-artifacts" label="Ожидаемые артефакты" values={practiceCase.expectedArtifacts} placeholder="Например, C4 Context" invalid={hasIssue('case-artifacts')} onChange={(expectedArtifacts) => setState((current) => updateActiveCaseDetails(current, { expectedArtifacts }))} />
                            <div id="case-stages" tabIndex={-1} aria-invalid={hasIssue('case-stages') || undefined} />
                        </div>
                    )}
                </section>
            </div>

            {state.builderUndo ? (
                <div className="practice-builder__undo" role="status">
                    <span>{state.builderUndo.message}</span>
                    <button type="button" onClick={() => setState((current) => undoLastBuilderChange(current))}>Отменить</button>
                </div>
            ) : null}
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
            case 'case-create':
                return <CaseCreationChooser state={state} setState={setState} onBackToLibrary={onBackToLibrary} />
            case 'case':
                return <CaseDetails state={state} setState={setState} onBackToLibrary={onBackToLibrary} />
            case 'case-preview':
                return <CaseDetails state={state} setState={setState} onBackToLibrary={onBackToLibrary} preview />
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
