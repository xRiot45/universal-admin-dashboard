import type { WidgetId } from "@/composition/registries/widget.registry"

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
  size: "small" | "medium" | "large"
  order: number
  visible: boolean
}

export interface DashboardPreset {
  id: DashboardPresetId
  name: string
  description: string
  defaultDateRange: string
  widgets: DashboardWidgetConfig[]
}
