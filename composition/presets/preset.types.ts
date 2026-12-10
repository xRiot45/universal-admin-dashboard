import type { ModuleId } from "@/composition/registries/module.registry"
import type { WidgetId } from "@/composition/registries/widget.registry"
import type {
  DashboardGoodDirection,
  DashboardMetricAggregation,
  DashboardMetricConfig,
  DashboardMetricFormat,
  DashboardMetricKey,
  DashboardRange,
  DashboardRecordColumn,
} from "@/features/dashboard/types/dashboard.types"

export type DashboardPresetId =
  | "general-business"
  | "saas"
  | "ecommerce"
  | "finance"
  | "project-management"
  | "crm"

export interface DashboardWidgetConfig {
  widgetId: WidgetId
  title: string
  description?: string
  size: "small" | "medium" | "large"
  order: number
  visible: boolean
}

export interface DashboardChartMetricConfig {
  metricKey: DashboardMetricKey
  label: string
  format: DashboardMetricFormat
  aggregation: DashboardMetricAggregation
  goodDirection: DashboardGoodDirection
}

export interface DashboardPresetCharts {
  line?: DashboardChartMetricConfig
  area?: DashboardChartMetricConfig
  barCategorySet?: string
  barFormat?: DashboardMetricFormat
  barAggregation?: "sum" | "latest"
  donutCategorySet?: string
  donutAggregation?: "sum" | "latest"
}

export interface DashboardRecordViewConfig {
  title: string
  description?: string
  columns: DashboardRecordColumn[]
}

export interface DashboardPreset {
  id: DashboardPresetId
  name: string
  description: string
  defaultRange: DashboardRange
  widgets: DashboardWidgetConfig[]
  metrics: DashboardMetricConfig[]
  charts: DashboardPresetCharts
  recordView?: DashboardRecordViewConfig
  quickActions?: ModuleId[]
}
