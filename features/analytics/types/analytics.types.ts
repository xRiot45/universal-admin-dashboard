import type { DashboardPreset } from "@/composition/presets/preset.types"
import type {
  DashboardDistributionSegment,
  DashboardMetricFormat,
  DashboardMetricValue,
  DashboardPeriod,
  DashboardPreviewState,
  DashboardRange,
  DashboardTrendData,
} from "@/features/dashboard"
import type { DashboardPresetId } from "@/composition/presets"

export interface AnalyticsComparisonRow {
  label: string
  current: number
  previous: number
  changePercent: number | null
}

export interface AnalyticsSnapshot {
  preset: DashboardPreset
  period: DashboardPeriod
  comparisonLabel: string
  metrics: DashboardMetricValue[]
  trend: DashboardTrendData | null
  comparison: {
    rows: AnalyticsComparisonRow[]
    format: DashboardMetricFormat
  } | null
  distribution: {
    segments: DashboardDistributionSegment[]
    total: number
    format: DashboardMetricFormat
  } | null
}

export interface AnalyticsQuery {
  presetId: DashboardPresetId
  range: DashboardRange
  previewState?: DashboardPreviewState
}

export type AnalyticsResult =
  | { status: "ready"; snapshot: AnalyticsSnapshot }
  | { status: "empty"; preset: DashboardPreset; period: DashboardPeriod }
  | { status: "error"; message: string; retryable: true }
