import type { ModuleId } from "@/composition/registries/module.registry"
import type {
  DashboardPreset,
  DashboardPresetId,
  DashboardWidgetConfig,
} from "@/composition/presets/preset.types"

export type DashboardRange = 7 | 14 | 30 | 90

export const DASHBOARD_RANGES = [
  7, 14, 30, 90,
] as const satisfies readonly DashboardRange[]

export type DashboardPreviewState = "empty" | "error"

export type DashboardResultStatus = "ready" | "empty" | "error"

export type DashboardMetricKey =
  | "revenue"
  | "activeUsers"
  | "openTasks"
  | "conversionRate"
  | "mrr"
  | "arr"
  | "activeSubscriptions"
  | "churnRate"
  | "orders"
  | "averageOrderValue"
  | "cashBalance"
  | "income"
  | "expenses"
  | "netProfit"
  | "cashFlow"
  | "activeProjects"
  | "onTimeRate"
  | "overdueTasks"
  | "pipelineValue"
  | "leads"
  | "customers"

export type DashboardMetricFormat = "currency" | "number" | "percent"

export type DashboardMetricAggregation = "sum" | "average" | "latest"

export type DashboardGoodDirection = "up" | "down" | "neutral"

export interface DashboardMetricConfig {
  key: DashboardMetricKey
  label: string
  format: DashboardMetricFormat
  aggregation: DashboardMetricAggregation
  goodDirection: DashboardGoodDirection
  emphasis: "primary" | "secondary"
}

export interface DashboardMetricValue {
  key: DashboardMetricKey
  label: string
  format: DashboardMetricFormat
  goodDirection: DashboardGoodDirection
  emphasis: "primary" | "secondary"
  value: number
  previousValue: number
  changePercent: number | null
  comparisonLabel: string
}

export interface DashboardPeriod {
  range: DashboardRange
  rangeLabel: string
  from: string
  to: string
  previousFrom: string
  previousTo: string
}

export interface DashboardTrendPoint {
  date: string
  current: number
  previous: number
}

export interface DashboardTrendData {
  metricKey: DashboardMetricKey
  seriesLabel: string
  format: DashboardMetricFormat
  points: DashboardTrendPoint[]
  currentValue: number
  previousValue: number
  changePercent: number | null
}

export interface DashboardCategoryComparison {
  label: string
  current: number
  previous: number
}

export interface DashboardDistributionSegment {
  label: string
  value: number
}

export interface DashboardActivityItem {
  id: string
  actorName: string
  action: string
  target: string
  createdAt: string
}

export type DashboardRecordColumnKey =
  "name" | "status" | "date" | "amount" | "category" | "stage" | "owner"

export type DashboardRecordValueFormat =
  "text" | "status" | "date" | "currency" | "number"

export interface DashboardRecordColumn {
  key: DashboardRecordColumnKey
  label: string
  format: DashboardRecordValueFormat
}

export interface DashboardRecordRow {
  id: string
  values: Partial<Record<DashboardRecordColumnKey, string | number>>
}

export interface DashboardProgressItem {
  id: string
  label: string
  detail?: string
  value: number
  max: number
}

export type DashboardDeadlineStatus = "on-track" | "at-risk" | "overdue"

export interface DashboardDeadlineItem {
  id: string
  title: string
  context: string
  dueDate: string
  status: DashboardDeadlineStatus
}

export type DashboardWidgetView =
  | {
      kind: "metric"
      config: DashboardWidgetConfig
      data: { metrics: DashboardMetricValue[] }
    }
  | {
      kind: "line"
      config: DashboardWidgetConfig
      data: DashboardTrendData
    }
  | {
      kind: "area"
      config: DashboardWidgetConfig
      data: DashboardTrendData
    }
  | {
      kind: "bar"
      config: DashboardWidgetConfig
      data: {
        categories: DashboardCategoryComparison[]
        format: DashboardMetricFormat
      }
    }
  | {
      kind: "donut"
      config: DashboardWidgetConfig
      data: { segments: DashboardDistributionSegment[]; total: number }
    }
  | {
      kind: "activity"
      config: DashboardWidgetConfig
      data: { items: DashboardActivityItem[] }
    }
  | {
      kind: "table"
      config: DashboardWidgetConfig
      data: {
        columns: DashboardRecordColumn[]
        rows: DashboardRecordRow[]
      }
    }
  | {
      kind: "progress"
      config: DashboardWidgetConfig
      data: { items: DashboardProgressItem[] }
    }
  | {
      kind: "actions"
      config: DashboardWidgetConfig
      data: { moduleIds: ModuleId[] }
    }
  | {
      kind: "deadline"
      config: DashboardWidgetConfig
      data: { items: DashboardDeadlineItem[] }
    }

export interface DashboardSnapshot {
  preset: DashboardPreset
  period: DashboardPeriod
  asOf: string
  widgets: DashboardWidgetView[]
}

export type DashboardResult =
  | { status: "ready"; snapshot: DashboardSnapshot }
  | { status: "empty"; preset: DashboardPreset; period: DashboardPeriod }
  | { status: "error"; message: string; retryable: true }

export interface DashboardQuery {
  presetId: DashboardPresetId
  range: DashboardRange
  previewState?: DashboardPreviewState
}

export interface DashboardMetricDay {
  date: string
  values: Partial<Record<DashboardMetricKey, number>>
}

export interface DashboardCategoryDay {
  date: string
  values: Record<string, number>
}

export interface DashboardCategorySet {
  id: string
  categories: string[]
  days: DashboardCategoryDay[]
}

export interface DashboardFixture {
  presetId: DashboardPresetId
  asOf: string
  metricDays: DashboardMetricDay[]
  categorySets: DashboardCategorySet[]
  activities: DashboardActivityItem[]
  records: DashboardRecordRow[]
  progress: DashboardProgressItem[]
  deadlines: DashboardDeadlineItem[]
}
