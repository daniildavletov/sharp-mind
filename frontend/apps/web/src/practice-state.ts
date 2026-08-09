export type PracticeScreen =
    | 'dashboard'
    | 'case'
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

export interface PracticeCase {
    id: string
    title: string
    summary: string
    description: string
    durationMinutes: number
    skills: string[]
    expectedArtifacts: string[]
    stages: PracticeStage[]
    isCustom: boolean
    sourceCaseId: string | null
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

export interface PracticeState {
    screen: PracticeScreen
    cases: PracticeCase[]
    attempts: PracticeAttempt[]
    activeCaseId: string
    activeAttemptId: string | null
    assessmentError: string | null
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

export function duplicateActiveCase(state: PracticeState): PracticeState {
    const source = getActiveCase(state)
    const copyId = `${source.id}-copy-${state.cases.length}`
    const copy: PracticeCase = {
        ...source,
        id: copyId,
        title: `${source.title} — копия`,
        isCustom: true,
        sourceCaseId: source.id,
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
        activeAttemptId: null,
    }
}

export function updateActiveCaseDetails(
    state: PracticeState,
    details: Pick<PracticeCase, 'title' | 'summary'>,
): PracticeState {
    return {
        ...state,
        cases: state.cases.map((item) =>
            item.id === state.activeCaseId ? { ...item, ...details } : item,
        ),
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
            item.id === activeCase.id ? { ...item, stages: reordered } : item,
        ),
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
