export type PracticeScreen =
    | 'dashboard'
    | 'case'
    | 'case-create'
    | 'case-preview'
    | 'attempt'
    | 'rubric'
    | 'debrief'
    | 'compare'
    | 'builder'

export type PracticeMode = 'guided' | 'simulation'
export type AttemptStatus = 'in-progress' | 'completed'
export type StageStatus = 'pending' | 'in-progress' | 'completed'
export type CriterionLevel = 'not-considered' | 'considered' | 'justified'
export type ArtifactKind = 'link' | 'snapshot'
export type CaseLifecycleStatus = 'draft' | 'ready'
export type CaseStageDefinitionStatus = 'empty' | 'incomplete' | 'complete'

export interface RubricCriterion {
    id: string
    title: string
    description: string
}

export interface PracticeStage {
    id: string
    shortTitle: string
    title: string
    prompt: string
    expectedResult: string
    criteria: RubricCriterion[]
    interviewerAnswers?: string[]
}

export interface CaseDraft {
    title: string
    summary: string
    description: string
    durationMinutes: number
    skills: string[]
    expectedArtifacts: string[]
    stages: PracticeStage[]
}

export interface PracticeCase extends CaseDraft {
    id: string
    isCustom: boolean
    sourceCaseId: string | null
    lifecycleStatus: CaseLifecycleStatus
    previousVersionId: string | null
}

export interface CaseValidationIssue {
    fieldId: string
    message: string
    stageId: string | null
}

export interface CaseValidationResult {
    valid: boolean
    completionPercentage: number
    completedCheckpoints: number
    totalCheckpoints: number
    issues: CaseValidationIssue[]
    stageStatuses: Record<string, CaseStageDefinitionStatus>
}

export interface CriterionAssessment {
    level: CriterionLevel
    evidenceId: string | null
}

export interface StageWork {
    status: StageStatus
    notes: string
    questions: string
    interviewerAnswersRevealed: boolean
    assessments: Record<string, CriterionAssessment>
}

export interface PracticeArtifact {
    id: string
    stageId: string
    title: string
    kind: ArtifactKind
    location: string
}

export interface PracticeAttempt {
    id: string
    caseId: string
    mode: PracticeMode
    status: AttemptStatus
    currentStageId: string
    elapsedSeconds: number
    stages: Record<string, StageWork>
    artifacts: PracticeArtifact[]
    reflection: string
}

export interface BuilderUndoState {
    caseSnapshot: PracticeCase
    selectedStageId: string | null
    message: string
}

export interface PracticeState {
    screen: PracticeScreen
    cases: PracticeCase[]
    attempts: PracticeAttempt[]
    activeCaseId: string
    activeAttemptId: string | null
    assessmentError: string | null
    activeBuilderStageId: string | null
    builderValidation: CaseValidationResult | null
    builderUndo: BuilderUndoState | null
}

const stages: PracticeStage[] = [
    {
        id: 'problem-boundaries',
        shortTitle: 'Задача и границы',
        title: 'Уточнение задачи и границ системы',
        prompt:
            'Сформулируйте вопросы интервьюеру, отделите обязательные сценарии от возможного развития и явно обозначьте границы первой версии.',
        expectedResult: 'Зафиксируйте пользователей, основные сценарии, границы и открытые вопросы.',
        criteria: [
            {
                id: 'actors-and-goals',
                title: 'Пользователи и цели определены',
                description: 'Понятно, кто взаимодействует с системой и какой результат ожидает.',
            },
            {
                id: 'scope-boundaries',
                title: 'Границы первой версии явны',
                description: 'Отделены обязательные возможности и то, что остаётся вне решения.',
            },
        ],
        interviewerAnswers: [
            'Резерв создаётся во время оформления заказа и действует 15 минут.',
            'Оплата выполняется внешним платёжным сервисом.',
            'В первой версии заказ обслуживается одним складом.',
        ],
    },
    {
        id: 'requirements',
        shortTitle: 'Требования',
        title: 'Функциональные и нефункциональные требования',
        prompt:
            'Опишите ключевые возможности системы и измеримые характеристики качества, которые повлияют на архитектуру.',
        expectedResult: 'Соберите приоритетный список функций и проверяемых требований качества.',
        criteria: [
            {
                id: 'functional-priorities',
                title: 'Функции расставлены по приоритету',
                description: 'Основной пользовательский поток отделён от второстепенных сценариев.',
            },
            {
                id: 'quality-measures',
                title: 'Качество выражено измеримо',
                description: 'Доступность, задержка и целостность описаны проверяемыми показателями.',
            },
        ],
    },
    {
        id: 'load-estimates',
        shortTitle: 'Оценка нагрузки',
        title: 'Ограничения и оценки нагрузки',
        prompt:
            'Оцените объём заказов, горячие товары, пиковую конкуренцию, рост данных и допустимые задержки.',
        expectedResult: 'Зафиксируйте оценки и покажите, какие решения они действительно меняют.',
        criteria: [
            {
                id: 'load-orders',
                title: 'Порядок нагрузки оценён',
                description: 'Есть дневные и пиковые оценки для чтения и записи.',
            },
            {
                id: 'hotspots',
                title: 'Выявлены горячие точки',
                description: 'Рассмотрены популярные товары и конкурентные запросы на остатки.',
            },
        ],
    },
    {
        id: 'system-context',
        shortTitle: 'Контекст и компоненты',
        title: 'Системный контекст и компоненты',
        prompt:
            'Определите границы системы и её взаимодействие с внешними системами. Разложите систему на ключевые компоненты и кратко опишите их ответственность.',
        expectedResult: 'Зафиксируйте границы системы, ключевые компоненты и их ответственность.',
        criteria: [
            {
                id: 'system-boundary',
                title: 'Граница системы читается однозначно',
                description: 'Внутренние компоненты отделены от клиентов, оплаты, уведомлений и склада.',
            },
            {
                id: 'component-ownership',
                title: 'Ответственность компонентов не пересекается',
                description: 'Для каждого компонента понятны данные, команды и зона изменений.',
            },
            {
                id: 'critical-flow',
                title: 'Основной поток проходит через компоненты',
                description: 'Создание заказа и резерва можно проследить от входа до результата.',
            },
        ],
    },
    {
        id: 'data-model',
        shortTitle: 'Данные и хранение',
        title: 'Доменная модель и хранение данных',
        prompt:
            'Определите сущности, инварианты, жизненные циклы и требования к хранению заказов, позиций, остатков и резервов.',
        expectedResult: 'Подготовьте модель данных и обоснуйте границы владения данными.',
        criteria: [
            {
                id: 'domain-invariants',
                title: 'Инварианты выражены моделью',
                description: 'Модель не допускает отрицательный остаток и заказ без действующего резерва.',
            },
            {
                id: 'storage-choice',
                title: 'Хранилища выбраны по требованиям',
                description: 'Выбор технологий связан с транзакциями, запросами и масштабом.',
            },
        ],
    },
    {
        id: 'contracts',
        shortTitle: 'API и события',
        title: 'API, события и взаимодействия',
        prompt:
            'Спроектируйте внешние команды, ответы, ошибки и события, связывающие заказ, резерв, оплату и освобождение остатков.',
        expectedResult: 'Опишите ключевые контракты и основной сценарий взаимодействия.',
        criteria: [
            {
                id: 'api-contracts',
                title: 'Контракты отражают жизненный цикл',
                description: 'Команды и ответы соответствуют состояниям заказа и резерва.',
            },
            {
                id: 'event-semantics',
                title: 'Семантика событий определена',
                description: 'Понятно, кто публикует события, кто потребляет и что означает доставка.',
            },
        ],
    },
    {
        id: 'consistency',
        shortTitle: 'Согласованность',
        title: 'Конкуренция, транзакции и согласованность',
        prompt:
            'Объясните корректность резервирования при конкурентных запросах, границы транзакций и поведение распределённых операций.',
        expectedResult: 'Опишите инварианты, конкурентный контроль и допустимую модель согласованности.',
        criteria: [
            {
                id: 'concurrency-control',
                title: 'Конкурентное изменение остатка безопасно',
                description: 'Есть обоснованный механизм предотвращения перепродажи.',
            },
            {
                id: 'transaction-boundary',
                title: 'Граница транзакции определена',
                description: 'Атомарные изменения отделены от распределённого взаимодействия.',
            },
        ],
    },
    {
        id: 'reliability',
        shortTitle: 'Отказы',
        title: 'Отказы, идемпотентность и восстановление',
        prompt:
            'Разберите повторы запросов и событий, недоступность зависимостей, истечение резерва и восстановление после частичных ошибок.',
        expectedResult: 'Зафиксируйте стратегии повторов, дедупликации, компенсаций и восстановления.',
        criteria: [
            {
                id: 'idempotency',
                title: 'Критические операции идемпотентны',
                description: 'Повтор команды или события не создаёт второй заказ или резерв.',
            },
            {
                id: 'recovery',
                title: 'Частичные отказы восстанавливаются',
                description: 'Описаны повтор, компенсация и наблюдение за зависшими операциями.',
            },
        ],
    },
    {
        id: 'security-observability',
        shortTitle: 'Защита и наблюдение',
        title: 'Безопасность и наблюдаемость',
        prompt:
            'Определите границы авторизации, защиту чувствительных данных и сигналы, необходимые для эксплуатации системы.',
        expectedResult: 'Свяжите угрозы и эксплуатационные риски с конкретными мерами и сигналами.',
        criteria: [
            {
                id: 'authorization',
                title: 'Доступ ограничен по ролям и ресурсам',
                description: 'Покупатель, оператор и внутренние сервисы имеют разные права.',
            },
            {
                id: 'operational-signals',
                title: 'Критические сигналы наблюдаемы',
                description: 'Есть метрики, логи и трассировка для заказа и резерва.',
            },
        ],
    },
    {
        id: 'tradeoffs',
        shortTitle: 'Компромиссы',
        title: 'Компромиссы и защита решения',
        prompt:
            'Соберите решение в короткий рассказ: требования, ключевые решения, альтернативы, риски и путь дальнейшего развития.',
        expectedResult: 'Подготовьте аргументированную защиту архитектуры без перечисления технологий ради технологий.',
        criteria: [
            {
                id: 'decision-tradeoffs',
                title: 'Компромиссы названы явно',
                description: 'Для ключевых решений перечислены выигрыш, цена и отклонённые альтернативы.',
            },
            {
                id: 'coherent-story',
                title: 'Решение образует связный рассказ',
                description: 'Архитектура прослеживается от требований до эксплуатации.',
            },
        ],
    },
]

const starterDocument = `Границы
Система отвечает за приём заказов, проверку доступности товаров и создание резервов до оплаты.
Не включает платежи и доставку — эти функции предоставляются внешними системами.

Внешние системы и взаимодействия
• Веб- и мобильные клиенты создают заказы и просматривают их статус.
• Платёжный шлюз подтверждает оплату.
• Сервис уведомлений отправляет письма и push-сообщения.
• Складская система управляет фактическими остатками.

Компоненты
• API Gateway — единая точка входа, аутентификация и ограничение запросов.
• Сервис заказов — жизненный цикл заказа.
• Сервис резервирования — доступность и временные резервы.
• Сервис каталога — товары и цены.
• Сервис пользователей — профиль, адреса и история заказов.
• Сервис уведомлений — письма и push-уведомления.
• PostgreSQL — заказы и резервы; Redis — короткоживущие данные резервов.
• Kafka — события OrderCreated, PaymentConfirmed и ReservationExpired.

Допущения
• Один заказ обслуживается одним складом.
• Резерв действует 15 минут.
• Частичный резерв не создаётся: либо доступны все позиции, либо заказ отклоняется.
• Оплата и доставка остаются за границей проектируемой системы.
• Все внешние команды и события содержат ключ идемпотентности.

Основной поток
1. Клиент создаёт заказ через API.
2. Сервис заказов запрашивает резервирование позиций.
3. Сервис резервирования атомарно создаёт резерв.
4. Заказ ожидает подтверждения оплаты.
5. Платёжный шлюз подтверждает оплату через событие.
6. Сервис заказов фиксирует оплату и подтверждает резерв.
7. Просроченный резерв освобождается фоновым процессом.

Открытые вопросы
• Нужен ли частичный резерв?
• Как освобождать остатки при задержке события оплаты?
• Как поддержать несколько складов в следующей версии?`

const practiceCase: PracticeCase = {
    id: 'orders-and-reservation',
    title: 'Система заказов и резервирования товара',
    summary: 'Спроектируйте оформление заказа без перепродажи остатков при конкурентных запросах.',
    description:
        'Интернет-магазину нужна backend-система, которая создаёт заказ, резервирует доступный товар, ожидает внешнюю оплату и безопасно освобождает просроченные резервы.',
    durationMinutes: 60,
    skills: ['Требования', 'C4', 'Модель данных', 'API', 'Согласованность', 'Надёжность'],
    expectedArtifacts: ['C4 Context', 'Модель данных', 'Ключевые API', 'Sequence резервирования'],
    stages,
    isCustom: false,
    sourceCaseId: null,
    lifecycleStatus: 'ready',
    previousVersionId: null,
}

function hasText(value: string): boolean {
    return value.trim().length > 0
}

function hasCompleteCriteria(stage: PracticeStage): boolean {
    return (
        stage.criteria.length > 0 &&
        stage.criteria.some(
            (criterion) => hasText(criterion.title) && hasText(criterion.description),
        )
    )
}

export function getCaseStageDefinitionStatus(
    stage: PracticeStage,
): CaseStageDefinitionStatus {
    const isEmpty =
        !hasText(stage.shortTitle) &&
        !hasText(stage.title) &&
        !hasText(stage.prompt) &&
        !hasText(stage.expectedResult) &&
        stage.criteria.every(
            (criterion) => !hasText(criterion.title) && !hasText(criterion.description),
        ) &&
        (stage.interviewerAnswers ?? []).every((answer) => !hasText(answer))

    if (isEmpty) {
        return 'empty'
    }

    return hasText(stage.shortTitle) &&
        hasText(stage.title) &&
        hasText(stage.prompt) &&
        hasText(stage.expectedResult) &&
        hasCompleteCriteria(stage)
        ? 'complete'
        : 'incomplete'
}

export function validateCaseDefinition(draft: CaseDraft): CaseValidationResult {
    const issues: CaseValidationIssue[] = []
    let completedCheckpoints = 0
    let totalCheckpoints = 7

    const addGeneralCheckpoint = (valid: boolean, fieldId: string, message: string) => {
        if (valid) {
            completedCheckpoints += 1
        } else {
            issues.push({ fieldId, message, stageId: null })
        }
    }

    addGeneralCheckpoint(hasText(draft.title), 'case-title', 'Добавьте название кейса.')
    addGeneralCheckpoint(hasText(draft.summary), 'case-summary', 'Добавьте краткую постановку.')
    addGeneralCheckpoint(
        hasText(draft.description),
        'case-description',
        'Добавьте полную постановку.',
    )
    addGeneralCheckpoint(
        Number.isFinite(draft.durationMinutes) && draft.durationMinutes > 0,
        'case-duration',
        'Укажите положительную длительность.',
    )
    addGeneralCheckpoint(
        draft.skills.some(hasText),
        'case-skills',
        'Добавьте хотя бы одну тренируемую область.',
    )
    addGeneralCheckpoint(
        draft.expectedArtifacts.some(hasText),
        'case-artifacts',
        'Добавьте хотя бы один ожидаемый артефакт.',
    )
    addGeneralCheckpoint(
        draft.stages.length > 0,
        'case-stages',
        'Добавьте хотя бы один этап.',
    )

    const stageStatuses: Record<string, CaseStageDefinitionStatus> = {}
    draft.stages.forEach((stage) => {
        stageStatuses[stage.id] = getCaseStageDefinitionStatus(stage)
        totalCheckpoints += 5

        const checkpoints: Array<[boolean, string, string]> = [
            [hasText(stage.shortTitle), `stage-${stage.id}-short-title`, 'Добавьте короткое название этапа.'],
            [hasText(stage.title), `stage-${stage.id}-title`, 'Добавьте полное название этапа.'],
            [hasText(stage.prompt), `stage-${stage.id}-prompt`, 'Добавьте задание этапа.'],
            [
                hasText(stage.expectedResult),
                `stage-${stage.id}-expected-result`,
                'Добавьте ожидаемый результат.',
            ],
            [
                hasCompleteCriteria(stage),
                `stage-${stage.id}-criteria`,
                'Добавьте минимум один полностью заполненный критерий.',
            ],
        ]

        checkpoints.forEach(([valid, fieldId, message]) => {
            if (valid) {
                completedCheckpoints += 1
            } else {
                issues.push({ fieldId, message, stageId: stage.id })
            }
        })
    })

    return {
        valid: issues.length === 0,
        completionPercentage: Math.round((completedCheckpoints / totalCheckpoints) * 100),
        completedCheckpoints,
        totalCheckpoints,
        issues,
        stageStatuses,
    }
}

function createStageWork(stage: PracticeStage, status: StageStatus = 'pending'): StageWork {
    return {
        status,
        notes: stage.id === 'system-context' ? starterDocument : '',
        questions: '',
        interviewerAnswersRevealed: false,
        assessments: {},
    }
}

function createAttempt(
    id: string,
    mode: PracticeMode,
    currentStageId: string,
    status: AttemptStatus,
): PracticeAttempt {
    const stageWork = Object.fromEntries(
        stages.map((stage) => [stage.id, createStageWork(stage)]),
    ) as Record<string, StageWork>

    const currentIndex = stages.findIndex((stage) => stage.id === currentStageId)
    stages.forEach((stage, index) => {
        stageWork[stage.id].status = index < currentIndex ? 'completed' : 'pending'
    })
    stageWork[currentStageId].status = status === 'completed' ? 'completed' : 'in-progress'

    if (status === 'completed') {
        stages.forEach((stage) => {
            stageWork[stage.id].status = 'completed'
        })
    }

    return {
        id,
        caseId: practiceCase.id,
        mode,
        status,
        currentStageId,
        elapsedSeconds: status === 'completed' ? 3180 : 1868,
        stages: stageWork,
        artifacts:
            status === 'completed'
                ? [
                      {
                          id: `${id}-context`,
                          stageId: 'system-context',
                          title: 'C4 Context',
                          kind: 'link',
                          location: 'https://example.com/previous-context',
                      },
                  ]
                : [
                      {
                          id: `${id}-context`,
                          stageId: 'system-context',
                          title: 'C4 Context',
                          kind: 'link',
                          location: 'https://example.com/c4-context',
                      },
                      {
                          id: `${id}-sequence`,
                          stageId: 'system-context',
                          title: 'Sequence: резервирование',
                          kind: 'snapshot',
                          location: 'reservation-sequence.png',
                      },
                  ],
        reflection:
            status === 'completed'
                ? 'В следующей попытке раньше зафиксировать инварианты и границы транзакций.'
                : '',
    }
}

export function createInitialPracticeState(): PracticeState {
    const previous = createAttempt('attempt-1', 'guided', 'tradeoffs', 'completed')
    const active = createAttempt('attempt-2', 'guided', 'system-context', 'in-progress')

    return {
        screen: 'dashboard',
        cases: [practiceCase],
        attempts: [previous, active],
        activeCaseId: practiceCase.id,
        activeAttemptId: active.id,
        assessmentError: null,
        activeBuilderStageId: null,
        builderValidation: null,
        builderUndo: null,
    }
}

export function getActiveCase(state: PracticeState): PracticeCase {
    return state.cases.find((item) => item.id === state.activeCaseId) ?? state.cases[0]!
}

export function getActiveAttempt(state: PracticeState): PracticeAttempt | null {
    if (!state.activeAttemptId) {
        return null
    }

    return state.attempts.find((item) => item.id === state.activeAttemptId) ?? null
}

export function startAttempt(state: PracticeState, mode: PracticeMode): PracticeState {
    const practiceCase = getActiveCase(state)
    const firstStage = practiceCase.stages[0]!
    const attemptId = `attempt-${state.attempts.length + 1}`
    const stageWork = Object.fromEntries(
        practiceCase.stages.map((stage) => [
            stage.id,
            {
                ...createStageWork(stage),
                notes: '',
            },
        ]),
    ) as Record<string, StageWork>
    stageWork[firstStage.id].status = 'in-progress'

    const attempt: PracticeAttempt = {
        id: attemptId,
        caseId: practiceCase.id,
        mode,
        status: 'in-progress',
        currentStageId: firstStage.id,
        elapsedSeconds: 0,
        stages: stageWork,
        artifacts: [],
        reflection: '',
    }

    return {
        ...state,
        screen: 'attempt',
        attempts: [...state.attempts, attempt],
        activeAttemptId: attemptId,
        assessmentError: null,
    }
}

export function completeCurrentStage(state: PracticeState): PracticeState {
    const activeAttempt = getActiveAttempt(state)
    if (!activeAttempt) {
        return state
    }

    return {
        ...state,
        screen: 'rubric',
        attempts: state.attempts.map((attempt) =>
            attempt.id === activeAttempt.id
                ? {
                      ...attempt,
                      stages: {
                          ...attempt.stages,
                          [attempt.currentStageId]: {
                              ...attempt.stages[attempt.currentStageId],
                              status: 'completed',
                          },
                      },
                  }
                : attempt,
        ),
        assessmentError: null,
    }
}

export function setCriterionAssessment(
    state: PracticeState,
    criterionId: string,
    level: CriterionLevel,
    evidenceId: string | null,
): PracticeState {
    const activeAttempt = getActiveAttempt(state)
    if (!activeAttempt) {
        return state
    }

    if (level === 'justified' && !evidenceId) {
        return {
            ...state,
            assessmentError: 'Для уровня «Обосновал» выберите доказательство.',
        }
    }

    const stageId = activeAttempt.currentStageId
    return {
        ...state,
        attempts: state.attempts.map((attempt) =>
            attempt.id === activeAttempt.id
                ? {
                      ...attempt,
                      stages: {
                          ...attempt.stages,
                          [stageId]: {
                              ...attempt.stages[stageId],
                              assessments: {
                                  ...attempt.stages[stageId].assessments,
                                  [criterionId]: { level, evidenceId },
                              },
                          },
                      },
                  }
                : attempt,
        ),
        assessmentError: null,
    }
}

export function addArtifact(
    state: PracticeState,
    artifact: Pick<PracticeArtifact, 'title' | 'kind' | 'location'>,
): PracticeState {
    const activeAttempt = getActiveAttempt(state)
    if (!activeAttempt) {
        return state
    }

    const nextArtifact: PracticeArtifact = {
        ...artifact,
        id: `${activeAttempt.id}-artifact-${activeAttempt.artifacts.length + 1}`,
        stageId: activeAttempt.currentStageId,
    }

    return {
        ...state,
        attempts: state.attempts.map((attempt) =>
            attempt.id === activeAttempt.id
                ? { ...attempt, artifacts: [...attempt.artifacts, nextArtifact] }
                : attempt,
        ),
    }
}

export function createBlankCase(state: PracticeState): PracticeState {
    const copyNumber = state.cases.filter((item) => item.isCustom).length + 1
    const draft: PracticeCase = {
        id: `custom-case-${copyNumber}`,
        title: '',
        summary: '',
        description: '',
        durationMinutes: 60,
        skills: [],
        expectedArtifacts: [],
        stages: [],
        isCustom: true,
        sourceCaseId: null,
        lifecycleStatus: 'draft',
        previousVersionId: null,
    }

    return {
        ...state,
        screen: 'builder',
        cases: [...state.cases, draft],
        activeCaseId: draft.id,
        activeBuilderStageId: null,
        builderValidation: null,
        builderUndo: null,
    }
}

export function duplicateActiveCase(state: PracticeState): PracticeState {
    const source = getActiveCase(state)
    const copyId = `${source.id}-copy-${state.cases.length}`
    const copy: PracticeCase = {
        ...source,
        id: copyId,
        title: `${source.title} — копия`,
        isCustom: true,
        sourceCaseId: source.id,
        lifecycleStatus: 'draft',
        previousVersionId: null,
        skills: [...source.skills],
        expectedArtifacts: [...source.expectedArtifacts],
        stages: source.stages.map((stage) => ({
            ...stage,
            criteria: stage.criteria.map((criterion) => ({ ...criterion })),
            interviewerAnswers: stage.interviewerAnswers ? [...stage.interviewerAnswers] : undefined,
        })),
    }

    return {
        ...state,
        screen: 'builder',
        cases: [...state.cases, copy],
        activeCaseId: copyId,
        activeBuilderStageId: copy.stages[0]?.id ?? null,
        builderValidation: null,
        builderUndo: null,
    }
}

export function updateActiveCaseDetails(
    state: PracticeState,
    details: Partial<CaseDraft>,
): PracticeState {
    return {
        ...state,
        cases: state.cases.map((item) =>
            item.id === state.activeCaseId
                ? { ...item, ...details, lifecycleStatus: item.isCustom ? 'draft' : item.lifecycleStatus }
                : item,
        ),
        builderValidation: null,
        builderUndo: null,
    }
}

function nextId(prefix: string, existingIds: string[]): string {
    let index = existingIds.length + 1
    while (existingIds.includes(`${prefix}-${index}`)) {
        index += 1
    }
    return `${prefix}-${index}`
}

function updateActiveCase(
    state: PracticeState,
    update: (practiceCase: PracticeCase) => PracticeCase,
): PracticeState {
    return {
        ...state,
        cases: state.cases.map((item) =>
            item.id === state.activeCaseId ? update(item) : item,
        ),
        builderValidation: null,
        builderUndo: null,
    }
}

export function addCaseStage(state: PracticeState): PracticeState {
    const practiceCase = getActiveCase(state)
    const stageId = nextId(
        `${practiceCase.id}-stage`,
        practiceCase.stages.map((stage) => stage.id),
    )
    const stage: PracticeStage = {
        id: stageId,
        shortTitle: '',
        title: '',
        prompt: '',
        expectedResult: '',
        criteria: [],
        interviewerAnswers: [],
    }

    return {
        ...updateActiveCase(state, (item) => ({
            ...item,
            lifecycleStatus: 'draft',
            stages: [...item.stages, stage],
        })),
        activeBuilderStageId: stageId,
    }
}

export function updateActiveCaseStage(
    state: PracticeState,
    stageId: string,
    details: Partial<Omit<PracticeStage, 'id' | 'criteria' | 'interviewerAnswers'>>,
): PracticeState {
    return updateActiveCase(state, (item) => ({
        ...item,
        lifecycleStatus: 'draft',
        stages: item.stages.map((stage) =>
            stage.id === stageId ? { ...stage, ...details } : stage,
        ),
    }))
}

export function addCaseCriterion(state: PracticeState, stageId: string): PracticeState {
    const stage = getActiveCase(state).stages.find((item) => item.id === stageId)
    if (!stage) {
        return state
    }
    const criterion: RubricCriterion = {
        id: nextId(`${stageId}-criterion`, stage.criteria.map((item) => item.id)),
        title: '',
        description: '',
    }

    return updateActiveCase(state, (item) => ({
        ...item,
        lifecycleStatus: 'draft',
        stages: item.stages.map((currentStage) =>
            currentStage.id === stageId
                ? { ...currentStage, criteria: [...currentStage.criteria, criterion] }
                : currentStage,
        ),
    }))
}

export function updateCaseCriterion(
    state: PracticeState,
    stageId: string,
    criterionId: string,
    details: Partial<Pick<RubricCriterion, 'title' | 'description'>>,
): PracticeState {
    return updateActiveCase(state, (item) => ({
        ...item,
        lifecycleStatus: 'draft',
        stages: item.stages.map((stage) =>
            stage.id === stageId
                ? {
                      ...stage,
                      criteria: stage.criteria.map((criterion) =>
                          criterion.id === criterionId
                              ? { ...criterion, ...details }
                              : criterion,
                      ),
                  }
                : stage,
        ),
    }))
}

export function duplicateCaseCriterion(
    state: PracticeState,
    stageId: string,
    criterionId: string,
): PracticeState {
    const stage = getActiveCase(state).stages.find((item) => item.id === stageId)
    const sourceIndex = stage?.criteria.findIndex((item) => item.id === criterionId) ?? -1
    if (!stage || sourceIndex < 0) {
        return state
    }
    const source = stage.criteria[sourceIndex]
    const copy: RubricCriterion = {
        ...source,
        id: nextId(`${stageId}-criterion`, stage.criteria.map((item) => item.id)),
    }

    return updateActiveCase(state, (item) => ({
        ...item,
        lifecycleStatus: 'draft',
        stages: item.stages.map((currentStage) => {
            if (currentStage.id !== stageId) {
                return currentStage
            }
            const criteria = [...currentStage.criteria]
            criteria.splice(sourceIndex + 1, 0, copy)
            return { ...currentStage, criteria }
        }),
    }))
}

export function addCaseInterviewerAnswer(
    state: PracticeState,
    stageId: string,
): PracticeState {
    return updateActiveCase(state, (item) => ({
        ...item,
        lifecycleStatus: 'draft',
        stages: item.stages.map((stage) =>
            stage.id === stageId
                ? {
                      ...stage,
                      interviewerAnswers: [...(stage.interviewerAnswers ?? []), ''],
                  }
                : stage,
        ),
    }))
}

export function updateCaseInterviewerAnswer(
    state: PracticeState,
    stageId: string,
    answerIndex: number,
    answer: string,
): PracticeState {
    return updateActiveCase(state, (item) => ({
        ...item,
        lifecycleStatus: 'draft',
        stages: item.stages.map((stage) => {
            if (stage.id !== stageId) {
                return stage
            }
            const answers = [...(stage.interviewerAnswers ?? [])]
            if (answerIndex < 0 || answerIndex >= answers.length) {
                return stage
            }
            answers[answerIndex] = answer
            return { ...stage, interviewerAnswers: answers }
        }),
    }))
}

export function duplicateCaseInterviewerAnswer(
    state: PracticeState,
    stageId: string,
    answerIndex: number,
): PracticeState {
    const stage = getActiveCase(state).stages.find((item) => item.id === stageId)
    const answers = stage?.interviewerAnswers ?? []
    if (answerIndex < 0 || answerIndex >= answers.length) {
        return state
    }

    return updateActiveCase(state, (item) => ({
        ...item,
        lifecycleStatus: 'draft',
        stages: item.stages.map((currentStage) => {
            if (currentStage.id !== stageId) {
                return currentStage
            }
            const nextAnswers = [...(currentStage.interviewerAnswers ?? [])]
            nextAnswers.splice(answerIndex + 1, 0, answers[answerIndex])
            return { ...currentStage, interviewerAnswers: nextAnswers }
        }),
    }))
}

export function duplicateCaseStage(state: PracticeState, stageId: string): PracticeState {
    const practiceCase = getActiveCase(state)
    const sourceIndex = practiceCase.stages.findIndex((stage) => stage.id === stageId)
    if (sourceIndex < 0) {
        return state
    }
    const source = practiceCase.stages[sourceIndex]
    const copyId = nextId(
        `${practiceCase.id}-stage`,
        practiceCase.stages.map((stage) => stage.id),
    )
    const copy: PracticeStage = {
        ...source,
        id: copyId,
        criteria: source.criteria.map((criterion, index) => ({
            ...criterion,
            id: `${copyId}-criterion-${index + 1}`,
        })),
        interviewerAnswers: source.interviewerAnswers
            ? [...source.interviewerAnswers]
            : [],
    }
    const stages = [...practiceCase.stages]
    stages.splice(sourceIndex + 1, 0, copy)

    return {
        ...updateActiveCase(state, (item) => ({
            ...item,
            lifecycleStatus: 'draft',
            stages,
        })),
        activeBuilderStageId: copyId,
    }
}

export function removeCaseCriterion(
    state: PracticeState,
    stageId: string,
    criterionId: string,
): PracticeState {
    const practiceCase = getActiveCase(state)
    const stage = practiceCase.stages.find((item) => item.id === stageId)
    if (!stage?.criteria.some((criterion) => criterion.id === criterionId)) {
        return state
    }

    return {
        ...updateActiveCase(state, (item) => ({
            ...item,
            lifecycleStatus: 'draft',
            stages: item.stages.map((currentStage) =>
                currentStage.id === stageId
                    ? {
                          ...currentStage,
                          criteria: currentStage.criteria.filter(
                              (criterion) => criterion.id !== criterionId,
                          ),
                      }
                    : currentStage,
            ),
        })),
        builderUndo: {
            caseSnapshot: practiceCase,
            selectedStageId: state.activeBuilderStageId,
            message: 'Критерий удалён.',
        },
    }
}

export function removeCaseInterviewerAnswer(
    state: PracticeState,
    stageId: string,
    answerIndex: number,
): PracticeState {
    const practiceCase = getActiveCase(state)
    const stage = practiceCase.stages.find((item) => item.id === stageId)
    const answers = stage?.interviewerAnswers ?? []
    if (answerIndex < 0 || answerIndex >= answers.length) {
        return state
    }

    return {
        ...updateActiveCase(state, (item) => ({
            ...item,
            lifecycleStatus: 'draft',
            stages: item.stages.map((currentStage) => {
                if (currentStage.id !== stageId) {
                    return currentStage
                }
                return {
                    ...currentStage,
                    interviewerAnswers: (currentStage.interviewerAnswers ?? []).filter(
                        (_, index) => index !== answerIndex,
                    ),
                }
            }),
        })),
        builderUndo: {
            caseSnapshot: practiceCase,
            selectedStageId: state.activeBuilderStageId,
            message: 'Ответ интервьюера удалён.',
        },
    }
}

export function removeCaseStage(state: PracticeState, stageId: string): PracticeState {
    const practiceCase = getActiveCase(state)
    if (!practiceCase.stages.some((stage) => stage.id === stageId)) {
        return state
    }
    const nextStages = practiceCase.stages.filter((stage) => stage.id !== stageId)

    return {
        ...updateActiveCase(state, (item) => ({
            ...item,
            lifecycleStatus: 'draft',
            stages: nextStages,
        })),
        activeBuilderStageId:
            state.activeBuilderStageId === stageId
                ? nextStages[0]?.id ?? null
                : state.activeBuilderStageId,
        builderUndo: {
            caseSnapshot: practiceCase,
            selectedStageId: state.activeBuilderStageId,
            message: 'Этап удалён.',
        },
    }
}

export function undoLastBuilderChange(state: PracticeState): PracticeState {
    if (!state.builderUndo) {
        return state
    }
    const { caseSnapshot, selectedStageId } = state.builderUndo
    return {
        ...state,
        cases: state.cases.map((item) =>
            item.id === caseSnapshot.id ? caseSnapshot : item,
        ),
        activeBuilderStageId: selectedStageId,
        builderUndo: null,
        builderValidation: null,
    }
}

export function moveCaseStage(
    state: PracticeState,
    stageId: string,
    direction: 'up' | 'down',
): PracticeState {
    const activeCase = getActiveCase(state)
    const currentIndex = activeCase.stages.findIndex((stage) => stage.id === stageId)
    const nextIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1
    if (currentIndex < 0 || nextIndex < 0 || nextIndex >= activeCase.stages.length) {
        return state
    }

    const reordered = [...activeCase.stages]
    const [stage] = reordered.splice(currentIndex, 1)
    reordered.splice(nextIndex, 0, stage)

    return {
        ...state,
        cases: state.cases.map((item) =>
            item.id === activeCase.id
                ? { ...item, lifecycleStatus: 'draft', stages: reordered }
                : item,
        ),
        builderValidation: null,
        builderUndo: null,
    }
}

export function reorderCaseStage(
    state: PracticeState,
    stageId: string,
    targetStageId: string,
): PracticeState {
    const practiceCase = getActiveCase(state)
    const sourceIndex = practiceCase.stages.findIndex((stage) => stage.id === stageId)
    const targetIndex = practiceCase.stages.findIndex((stage) => stage.id === targetStageId)
    if (sourceIndex < 0 || targetIndex < 0 || sourceIndex === targetIndex) {
        return state
    }
    const stages = [...practiceCase.stages]
    const [stage] = stages.splice(sourceIndex, 1)
    stages.splice(targetIndex, 0, stage)

    return updateActiveCase(state, (item) => ({
        ...item,
        lifecycleStatus: 'draft',
        stages,
    }))
}

export function moveCaseCriterion(
    state: PracticeState,
    stageId: string,
    criterionId: string,
    direction: 'up' | 'down',
): PracticeState {
    return updateActiveCase(state, (item) => ({
        ...item,
        lifecycleStatus: 'draft',
        stages: item.stages.map((stage) => {
            if (stage.id !== stageId) {
                return stage
            }
            const index = stage.criteria.findIndex((criterion) => criterion.id === criterionId)
            const nextIndex = direction === 'up' ? index - 1 : index + 1
            if (index < 0 || nextIndex < 0 || nextIndex >= stage.criteria.length) {
                return stage
            }
            const criteria = [...stage.criteria]
            const [criterion] = criteria.splice(index, 1)
            criteria.splice(nextIndex, 0, criterion)
            return { ...stage, criteria }
        }),
    }))
}

export function moveCaseInterviewerAnswer(
    state: PracticeState,
    stageId: string,
    answerIndex: number,
    direction: 'up' | 'down',
): PracticeState {
    return updateActiveCase(state, (item) => ({
        ...item,
        lifecycleStatus: 'draft',
        stages: item.stages.map((stage) => {
            if (stage.id !== stageId) {
                return stage
            }
            const answers = [...(stage.interviewerAnswers ?? [])]
            const nextIndex = direction === 'up' ? answerIndex - 1 : answerIndex + 1
            if (answerIndex < 0 || nextIndex < 0 || nextIndex >= answers.length) {
                return stage
            }
            const [answer] = answers.splice(answerIndex, 1)
            answers.splice(nextIndex, 0, answer)
            return { ...stage, interviewerAnswers: answers }
        }),
    }))
}

export function reorderCaseCriterion(
    state: PracticeState,
    stageId: string,
    criterionId: string,
    targetCriterionId: string,
): PracticeState {
    return updateActiveCase(state, (item) => ({
        ...item,
        lifecycleStatus: 'draft',
        stages: item.stages.map((stage) => {
            if (stage.id !== stageId) {
                return stage
            }
            const sourceIndex = stage.criteria.findIndex(
                (criterion) => criterion.id === criterionId,
            )
            const targetIndex = stage.criteria.findIndex(
                (criterion) => criterion.id === targetCriterionId,
            )
            if (sourceIndex < 0 || targetIndex < 0 || sourceIndex === targetIndex) {
                return stage
            }
            const criteria = [...stage.criteria]
            const [criterion] = criteria.splice(sourceIndex, 1)
            criteria.splice(targetIndex, 0, criterion)
            return { ...stage, criteria }
        }),
    }))
}

export function reorderCaseInterviewerAnswer(
    state: PracticeState,
    stageId: string,
    answerIndex: number,
    targetAnswerIndex: number,
): PracticeState {
    return updateActiveCase(state, (item) => ({
        ...item,
        lifecycleStatus: 'draft',
        stages: item.stages.map((stage) => {
            if (stage.id !== stageId) {
                return stage
            }
            const answers = [...(stage.interviewerAnswers ?? [])]
            if (
                answerIndex < 0 ||
                targetAnswerIndex < 0 ||
                answerIndex >= answers.length ||
                targetAnswerIndex >= answers.length ||
                answerIndex === targetAnswerIndex
            ) {
                return stage
            }
            const [answer] = answers.splice(answerIndex, 1)
            answers.splice(targetAnswerIndex, 0, answer)
            return { ...stage, interviewerAnswers: answers }
        }),
    }))
}

export function openCaseCreationChooser(state: PracticeState): PracticeState {
    return {
        ...state,
        screen: 'case-create',
        builderValidation: null,
        builderUndo: null,
    }
}

export function previewActiveCase(state: PracticeState): PracticeState {
    return { ...state, screen: 'case-preview' }
}

export function markActiveCaseReady(state: PracticeState): PracticeState {
    const validation = validateCaseDefinition(getActiveCase(state))
    if (!validation.valid) {
        return {
            ...state,
            screen: 'builder',
            activeBuilderStageId: validation.issues[0]?.stageId ?? null,
            builderValidation: validation,
        }
    }

    return {
        ...state,
        screen: 'case',
        cases: state.cases.map((item) =>
            item.id === state.activeCaseId ? { ...item, lifecycleStatus: 'ready' } : item,
        ),
        builderValidation: validation,
        builderUndo: null,
    }
}

export function editActiveCase(state: PracticeState): PracticeState {
    const source = getActiveCase(state)
    if (!source.isCustom) {
        return duplicateActiveCase(state)
    }

    const hasAttempts = state.attempts.some((attempt) => attempt.caseId === source.id)
    if (!hasAttempts) {
        return {
            ...state,
            screen: 'builder',
            cases: state.cases.map((item) =>
                item.id === source.id ? { ...item, lifecycleStatus: 'draft' } : item,
            ),
            activeBuilderStageId: source.stages[0]?.id ?? null,
            builderValidation: null,
            builderUndo: null,
        }
    }

    const versionId = nextId(
        `${source.id}-version`,
        state.cases.map((item) => item.id),
    )
    const version: PracticeCase = {
        ...source,
        id: versionId,
        lifecycleStatus: 'draft',
        previousVersionId: source.id,
        skills: [...source.skills],
        expectedArtifacts: [...source.expectedArtifacts],
        stages: source.stages.map((stage) => ({
            ...stage,
            criteria: stage.criteria.map((criterion) => ({ ...criterion })),
            interviewerAnswers: stage.interviewerAnswers
                ? [...stage.interviewerAnswers]
                : [],
        })),
    }

    return {
        ...state,
        screen: 'builder',
        cases: [...state.cases, version],
        activeCaseId: version.id,
        activeBuilderStageId: version.stages[0]?.id ?? null,
        builderValidation: null,
        builderUndo: null,
    }
}

export function finishAttempt(state: PracticeState): PracticeState {
    const activeAttempt = getActiveAttempt(state)
    if (!activeAttempt) {
        return state
    }

    return {
        ...state,
        screen: 'debrief',
        attempts: state.attempts.map((attempt) =>
            attempt.id === activeAttempt.id ? { ...attempt, status: 'completed' } : attempt,
        ),
        assessmentError: null,
    }
}

export function getComparisonAttempts(state: PracticeState): PracticeAttempt[] {
    const activeAttempt = getActiveAttempt(state)
    if (!activeAttempt || activeAttempt.status !== 'completed') {
        return []
    }

    return state.attempts
        .filter(
            (attempt) =>
                attempt.caseId === activeAttempt.caseId && attempt.status === 'completed',
        )
        .slice(-2)
}

export function openPracticeScreen(
    state: PracticeState,
    screen: PracticeScreen,
): PracticeState {
    return { ...state, screen, assessmentError: null }
}

export function resumeActiveAttempt(state: PracticeState): PracticeState {
    const attempt = getActiveAttempt(state)
    if (!attempt || attempt.status !== 'in-progress') {
        return state
    }
    return {
        ...state,
        screen: 'attempt',
        activeCaseId: attempt.caseId,
        assessmentError: null,
    }
}

export function selectAttemptForDebrief(
    state: PracticeState,
    attemptId: string,
): PracticeState {
    const attempt = state.attempts.find((item) => item.id === attemptId)
    if (!attempt || attempt.status !== 'completed') {
        return state
    }
    return {
        ...state,
        screen: 'debrief',
        activeAttemptId: attempt.id,
        activeCaseId: attempt.caseId,
        assessmentError: null,
    }
}

export function selectPracticeStage(state: PracticeState, stageId: string): PracticeState {
    const activeAttempt = getActiveAttempt(state)
    const activeCase = getActiveCase(state)
    if (
        !activeAttempt ||
        !activeCase.stages.some((stage) => stage.id === stageId) ||
        stageId === activeAttempt.currentStageId
    ) {
        return state
    }

    const previousStage = activeAttempt.stages[activeAttempt.currentStageId]
    return {
        ...state,
        screen: 'attempt',
        attempts: state.attempts.map((attempt) =>
            attempt.id === activeAttempt.id
                ? {
                      ...attempt,
                      currentStageId: stageId,
                      stages: {
                          ...attempt.stages,
                          [attempt.currentStageId]: {
                              ...previousStage,
                              status:
                                  previousStage.status === 'completed' ? 'completed' : 'pending',
                          },
                          [stageId]: {
                              ...attempt.stages[stageId],
                              status:
                                  attempt.stages[stageId].status === 'completed'
                                      ? 'completed'
                                      : 'in-progress',
                          },
                      },
                  }
                : attempt,
        ),
        assessmentError: null,
    }
}

export function updateStageNotes(state: PracticeState, notes: string): PracticeState {
    const activeAttempt = getActiveAttempt(state)
    if (!activeAttempt) {
        return state
    }

    const stageId = activeAttempt.currentStageId
    return {
        ...state,
        attempts: state.attempts.map((attempt) =>
            attempt.id === activeAttempt.id
                ? {
                      ...attempt,
                      stages: {
                          ...attempt.stages,
                          [stageId]: { ...attempt.stages[stageId], notes },
                      },
                  }
                : attempt,
        ),
    }
}

export function revealInterviewerAnswers(state: PracticeState): PracticeState {
    const activeAttempt = getActiveAttempt(state)
    if (!activeAttempt) {
        return state
    }

    const stageId = activeAttempt.currentStageId
    return {
        ...state,
        attempts: state.attempts.map((attempt) =>
            attempt.id === activeAttempt.id
                ? {
                      ...attempt,
                      stages: {
                          ...attempt.stages,
                          [stageId]: {
                              ...attempt.stages[stageId],
                              interviewerAnswersRevealed: true,
                          },
                      },
                  }
                : attempt,
        ),
    }
}

export function continueAfterRubric(state: PracticeState): PracticeState {
    const activeAttempt = getActiveAttempt(state)
    const activeCase = getActiveCase(state)
    if (!activeAttempt) {
        return state
    }

    const currentIndex = activeCase.stages.findIndex(
        (stage) => stage.id === activeAttempt.currentStageId,
    )
    const nextStage = [
        ...activeCase.stages.slice(currentIndex + 1),
        ...activeCase.stages.slice(0, currentIndex),
    ].find((stage) => activeAttempt.stages[stage.id].status !== 'completed')

    if (!nextStage) {
        return finishAttempt(state)
    }

    return {
        ...state,
        screen: 'attempt',
        attempts: state.attempts.map((attempt) =>
            attempt.id === activeAttempt.id
                ? {
                      ...attempt,
                      currentStageId: nextStage.id,
                      stages: {
                          ...attempt.stages,
                          [nextStage.id]: {
                              ...attempt.stages[nextStage.id],
                              status: 'in-progress',
                          },
                      },
                  }
                : attempt,
        ),
        assessmentError: null,
    }
}

export function tickAttemptTime(state: PracticeState): PracticeState {
    const activeAttempt = getActiveAttempt(state)
    if (!activeAttempt || activeAttempt.status !== 'in-progress') {
        return state
    }

    return {
        ...state,
        attempts: state.attempts.map((attempt) =>
            attempt.id === activeAttempt.id
                ? { ...attempt, elapsedSeconds: attempt.elapsedSeconds + 1 }
                : attempt,
        ),
    }
}

export function updateReflection(state: PracticeState, reflection: string): PracticeState {
    const activeAttempt = getActiveAttempt(state)
    if (!activeAttempt) {
        return state
    }

    return {
        ...state,
        attempts: state.attempts.map((attempt) =>
            attempt.id === activeAttempt.id ? { ...attempt, reflection } : attempt,
        ),
    }
}
