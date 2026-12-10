import type {
  DashboardActivityItem,
  DashboardCategoryDay,
  DashboardCategorySet,
  DashboardDeadlineItem,
  DashboardFixture,
  DashboardMetricDay,
  DashboardMetricKey,
  DashboardProgressItem,
  DashboardRecordRow,
} from "@/features/dashboard/types/dashboard.types"
import type { DashboardPresetId } from "@/composition/presets"
import { DEMO_NOW } from "@/infrastructure/mock/datasets/shared"
import { createUsersFixture } from "@/infrastructure/mock/datasets/users.mock"
import { toDateOnly } from "@/features/dashboard/utils/date-range"

const DAY_MS = 24 * 60 * 60 * 1000
const FIXTURE_DAYS = 180

const METRIC_KEYS: DashboardMetricKey[] = [
  "revenue",
  "activeUsers",
  "openTasks",
  "conversionRate",
  "mrr",
  "arr",
  "activeSubscriptions",
  "churnRate",
  "orders",
  "averageOrderValue",
  "cashBalance",
  "income",
  "expenses",
  "netProfit",
  "cashFlow",
  "activeProjects",
  "onTimeRate",
  "overdueTasks",
  "pipelineValue",
  "leads",
  "customers",
]

const CATEGORY_SETS: Record<
  DashboardPresetId,
  Array<{
    id: string
    categories: string[]
    weights: number[]
    metricKey?: DashboardMetricKey
  }>
> = {
  "general-business": [],
  saas: [
    {
      id: "planMix",
      categories: ["Starter", "Growth", "Scale", "Enterprise"],
      weights: [0.38, 0.3, 0.2, 0.12],
      metricKey: "activeSubscriptions",
    },
  ],
  ecommerce: [
    {
      id: "salesByCategory",
      categories: ["Apparel", "Home", "Electronics", "Beauty", "Outdoors"],
      weights: [0.28, 0.24, 0.22, 0.14, 0.12],
      metricKey: "revenue",
    },
    {
      id: "orderChannels",
      categories: ["Direct", "Marketplace", "Social", "Referral"],
      weights: [0.42, 0.28, 0.18, 0.12],
      metricKey: "orders",
    },
  ],
  finance: [
    {
      id: "incomeVsExpenses",
      categories: ["Income", "Expenses"],
      weights: [0.6, 0.4],
    },
  ],
  "project-management": [
    {
      id: "tasksByStatus",
      categories: ["Backlog", "In progress", "Review", "Done"],
      weights: [0.22, 0.34, 0.16, 0.28],
      metricKey: "openTasks",
    },
  ],
  crm: [
    {
      id: "pipelineByStage",
      categories: ["New", "Qualified", "Proposal", "Negotiation", "Won"],
      weights: [0.25, 0.22, 0.2, 0.16, 0.17],
      metricKey: "pipelineValue",
    },
  ],
}

const ACCOUNT_NAMES = [
  "Northwind Studio",
  "Atlas Labs",
  "Brightline Co",
  "Cedar Works",
  "Harbor Digital",
  "Juniper Group",
  "Lumen Supply",
  "Mosaic Field",
]

const TRANSACTION_NAMES = [
  "Cloud hosting",
  "Payroll",
  "Stripe payout",
  "Office lease",
  "Vendor invoice",
  "Subscription renewal",
  "Travel expense",
  "Equipment purchase",
]

const CRM_STAGES = ["New", "Qualified", "Proposal", "Negotiation", "Won"]

const USERS = createUsersFixture()

const ACTIVITY_DAYS = [
  0, 1, 2, 3, 4, 5, 6, 1, 2, 3, 4, 5, 8, 9, 10, 12, 14, 16, 18, 21, 24, 28, 35,
  42, 50, 60, 75, 90,
]

const RECORD_DAYS = [
  0, 1, 2, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 21, 24, 28, 32, 38, 45,
  55, 70,
]

function round(value: number, decimals = 0): number {
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

function wave(index: number, phase = 0, amplitude = 1): number {
  return Math.sin((index + phase) / 5.5) * amplitude
}

function metricValue(key: DashboardMetricKey, index: number): number {
  const mrr = 32_000 + wave(index, 0, 1_800) + index * 22
  const income = 5_400 + wave(index, 2, 650) + index * 3
  const expenses = 3_200 + wave(index, 8, 420) + index * 1.5
  const revenue = 4_800 + wave(index, 1, 850) + index * 4
  const orders = 108 + wave(index, 2, 24) + index * 0.2

  switch (key) {
    case "revenue":
      return round(revenue)
    case "activeUsers":
      return round(610 + wave(index, 3, 38) + index * 0.8)
    case "openTasks":
      return round(78 + wave(index, 5, 14) - index * 0.06)
    case "conversionRate":
      return round(3.4 + wave(index, 1, 0.35), 1)
    case "mrr":
      return round(mrr)
    case "arr":
      return round(mrr * 12)
    case "activeSubscriptions":
      return round(418 + wave(index, 4, 18) + index * 0.22)
    case "churnRate":
      return round(1.9 + wave(index, 6, 0.24), 1)
    case "orders":
      return round(orders)
    case "averageOrderValue":
      return round(revenue / Math.max(orders, 1), 1)
    case "cashBalance":
      return round(1_180_000 + wave(index, 0, 18_000) + index * 420)
    case "income":
      return round(income)
    case "expenses":
      return round(expenses)
    case "netProfit":
      return round(income - expenses)
    case "cashFlow":
      return round(income - expenses + 220)
    case "activeProjects":
      return round(20 + wave(index, 3, 2.5))
    case "onTimeRate":
      return round(84 + wave(index, 5, 4.5), 1)
    case "overdueTasks":
      return round(5 + wave(index, 2, 2))
    case "pipelineValue":
      return round(480_000 + wave(index, 4, 22_000) + index * 260)
    case "leads":
      return round(38 + wave(index, 6, 7) + index * 0.08)
    case "customers":
      return round(284 + wave(index, 8, 12) + index * 0.14)
  }
}

function createMetricDays(asOf: string): DashboardMetricDay[] {
  const end = new Date(`${toDateOnly(asOf)}T00:00:00.000Z`).getTime()
  const start = end - (FIXTURE_DAYS - 1) * DAY_MS

  return Array.from({ length: FIXTURE_DAYS }, (_, index) => {
    const date = new Date(start + index * DAY_MS).toISOString().slice(0, 10)
    const values = Object.fromEntries(
      METRIC_KEYS.map((key) => [key, metricValue(key, index)])
    ) as Record<DashboardMetricKey, number>

    return { date, values }
  })
}

function createCategoryDay(
  date: string,
  index: number,
  categories: string[],
  weights: number[],
  total: number
): DashboardCategoryDay {
  const raw = categories.map(
    (_category, categoryIndex) =>
      (weights[categoryIndex] ?? 0) * (1 + wave(index, categoryIndex * 4, 0.16))
  )
  const rawTotal = raw.reduce((sum, value) => sum + value, 0)

  return {
    date,
    values: Object.fromEntries(
      categories.map((category, categoryIndex) => [
        category,
        round(total * ((raw[categoryIndex] ?? 0) / rawTotal)),
      ])
    ),
  }
}

function createCategorySets(
  presetId: DashboardPresetId,
  metricDays: DashboardMetricDay[]
): DashboardCategorySet[] {
  const definitions = CATEGORY_SETS[presetId]

  return definitions.map((definition) => ({
    id: definition.id,
    categories: definition.categories,
    days: metricDays.map((day, index) => {
      if (definition.id === "incomeVsExpenses") {
        return {
          date: day.date,
          values: {
            Income: day.values.income ?? 0,
            Expenses: day.values.expenses ?? 0,
          },
        }
      }

      return createCategoryDay(
        day.date,
        index,
        definition.categories,
        definition.weights,
        day.values[definition.metricKey ?? "revenue"] ?? 0
      )
    }),
  }))
}

function presetTarget(presetId: DashboardPresetId): string {
  switch (presetId) {
    case "general-business":
      return "account"
    case "saas":
      return "account"
    case "ecommerce":
      return "order"
    case "finance":
      return "transaction"
    case "project-management":
      return "task"
    case "crm":
      return "lead"
  }
}

function createActivities(
  presetId: DashboardPresetId
): DashboardActivityItem[] {
  const actions = ["updated", "reviewed", "created", "resolved", "assigned"]
  const target = presetTarget(presetId)
  const base = Date.parse(DEMO_NOW)

  return ACTIVITY_DAYS.map((daysAgo, index) => {
    const actor = USERS[index % USERS.length]!
    const createdAt = new Date(
      base - (daysAgo * DAY_MS + (index % 8) * 3_600_000)
    ).toISOString()

    return {
      id: `act_${presetId}_${String(index + 1).padStart(2, "0")}`,
      actorName: actor.name,
      action: actions[index % actions.length]!,
      target: `${target} #${String(1042 + index).padStart(4, "0")}`,
      createdAt,
    }
  })
}

function recordName(presetId: DashboardPresetId, index: number): string {
  switch (presetId) {
    case "general-business":
    case "saas":
      return ACCOUNT_NAMES[index % ACCOUNT_NAMES.length]!
    case "ecommerce":
      return `#ORD-${1120 + index}`
    case "finance":
      return TRANSACTION_NAMES[index % TRANSACTION_NAMES.length]!
    case "project-management":
      return `Task ${index + 1}`
    case "crm":
      return ACCOUNT_NAMES[(index + 3) % ACCOUNT_NAMES.length]!
  }
}

function recordAmount(presetId: DashboardPresetId, index: number): number {
  if (presetId === "crm") {
    return 12_000 + index * 2_400 + (index % 3) * 3_500
  }

  if (presetId === "finance") {
    return 850 + index * 420
  }

  if (presetId === "ecommerce") {
    return 35 + index * 9
  }

  return 120 + index * 37 + (index % 4) * 80
}

function createRecords(presetId: DashboardPresetId): DashboardRecordRow[] {
  const statuses = ["active", "pending", "completed", "review", "at-risk"]
  const categories = ["Operations", "Growth", "Product", "Support"]
  const base = Date.parse(DEMO_NOW)

  return RECORD_DAYS.map((daysAgo, index) => {
    const date = new Date(base - daysAgo * DAY_MS).toISOString()
    const name = recordName(presetId, index)
    const owner = USERS[index % USERS.length]!.name

    return {
      id: `rec_${presetId}_${String(index + 1).padStart(2, "0")}`,
      values: {
        name,
        status: statuses[index % statuses.length]!,
        date: date.slice(0, 10),
        amount: recordAmount(presetId, index),
        category: categories[index % categories.length]!,
        stage: CRM_STAGES[index % CRM_STAGES.length]!,
        owner,
      },
    }
  })
}

function createProgress(presetId: DashboardPresetId): DashboardProgressItem[] {
  const configs: Record<
    DashboardPresetId,
    Array<{ label: string; detail: string; value: number; max: number }>
  > = {
    "general-business": [
      {
        label: "Revenue target",
        detail: "Quarterly plan",
        value: 72,
        max: 100,
      },
      { label: "New accounts", detail: "This month", value: 48, max: 60 },
      { label: "Support SLA", detail: "Within 4 hours", value: 94, max: 100 },
      { label: "Hiring plan", detail: "Open roles", value: 5, max: 8 },
    ],
    saas: [
      { label: "Onboarding", detail: "New accounts", value: 68, max: 100 },
      { label: "Trial conversion", detail: "Last 30 days", value: 42, max: 60 },
      {
        label: "Seat expansion",
        detail: "Growth accounts",
        value: 31,
        max: 40,
      },
      { label: "Support SLA", detail: "First response", value: 96, max: 100 },
    ],
    ecommerce: [
      { label: "Fulfillment", detail: "Orders shipped", value: 86, max: 100 },
      { label: "Returns", detail: "Within policy", value: 12, max: 25 },
      { label: "Catalog", detail: "Products updated", value: 64, max: 80 },
      { label: "Campaign", detail: "Seasonal launch", value: 7, max: 10 },
    ],
    finance: [
      { label: "Marketing", detail: "Budget used", value: 68, max: 100 },
      { label: "Operations", detail: "Budget used", value: 54, max: 100 },
      { label: "Product", detail: "Budget used", value: 72, max: 100 },
      { label: "Payroll", detail: "Budget used", value: 46, max: 100 },
    ],
    "project-management": [
      {
        label: "Atlas redesign",
        detail: "Design delivery",
        value: 72,
        max: 100,
      },
      {
        label: "Billing migration",
        detail: "Engineering",
        value: 46,
        max: 100,
      },
      {
        label: "Mobile beta",
        detail: "Release readiness",
        value: 81,
        max: 100,
      },
      { label: "Data cleanup", detail: "Migration", value: 38, max: 100 },
    ],
    crm: [
      { label: "Pipeline coverage", detail: "Target 3x", value: 2.6, max: 3 },
      {
        label: "Follow-up SLA",
        detail: "Within 24 hours",
        value: 88,
        max: 100,
      },
      { label: "New leads", detail: "Qualified", value: 124, max: 160 },
      { label: "Win rate", detail: "Closed deals", value: 31, max: 45 },
    ],
  }

  return configs[presetId].map((item, index) => ({
    id: `prg_${presetId}_${index + 1}`,
    ...item,
  }))
}

function createDeadlines(presetId: DashboardPresetId): DashboardDeadlineItem[] {
  const base = Date.parse(DEMO_NOW)
  const titles = [
    "Quarterly review",
    "Renewal decision",
    "Security checklist",
    "Data migration",
    "Team planning",
  ]
  const contexts = [
    "Workspace operations",
    "Vendor contract",
    "Compliance",
    "Platform",
    "People",
  ]

  return [2, 5, 8, 11, -2].map((offset, index) => ({
    id: `dln_${presetId}_${index + 1}`,
    title: titles[index]!,
    context: contexts[index]!,
    dueDate: new Date(base + offset * DAY_MS).toISOString().slice(0, 10),
    status: offset < 0 ? "overdue" : offset <= 5 ? "at-risk" : "on-track",
  }))
}

export function createDashboardFixture(
  presetId: DashboardPresetId
): DashboardFixture {
  const metricDays = createMetricDays(DEMO_NOW)

  return {
    presetId,
    asOf: DEMO_NOW,
    metricDays,
    categorySets: createCategorySets(presetId, metricDays),
    activities: createActivities(presetId),
    records: createRecords(presetId),
    progress: createProgress(presetId),
    deadlines: createDeadlines(presetId),
  }
}
