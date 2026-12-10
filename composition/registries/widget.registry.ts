import type { Permission } from "@/features/roles"

export type WidgetKind =
  | "metric"
  | "line"
  | "area"
  | "bar"
  | "donut"
  | "activity"
  | "table"
  | "progress"
  | "actions"
  | "deadline"

export type WidgetId =
  | "metric-overview"
  | "line-trend"
  | "area-trend"
  | "bar-comparison"
  | "donut-distribution"
  | "activity-feed"
  | "recent-records"
  | "progress-list"
  | "quick-actions"
  | "deadline-list"

export interface WidgetDefinition {
  id: WidgetId
  name: string
  kind: WidgetKind
  defaultSize: "small" | "medium" | "large"
  requiredPermissions?: Permission[]
}

export const WIDGET_REGISTRY: WidgetDefinition[] = [
  {
    id: "metric-overview",
    name: "Metric overview",
    kind: "metric",
    defaultSize: "large",
  },
  {
    id: "line-trend",
    name: "Trend over time",
    kind: "line",
    defaultSize: "large",
  },
  {
    id: "area-trend",
    name: "Volume trend",
    kind: "area",
    defaultSize: "large",
  },
  {
    id: "bar-comparison",
    name: "Comparison",
    kind: "bar",
    defaultSize: "medium",
  },
  {
    id: "donut-distribution",
    name: "Distribution",
    kind: "donut",
    defaultSize: "medium",
  },
  {
    id: "activity-feed",
    name: "Recent activity",
    kind: "activity",
    defaultSize: "medium",
  },
  {
    id: "recent-records",
    name: "Recent records",
    kind: "table",
    defaultSize: "medium",
  },
  {
    id: "progress-list",
    name: "Progress",
    kind: "progress",
    defaultSize: "medium",
  },
  {
    id: "quick-actions",
    name: "Quick actions",
    kind: "actions",
    defaultSize: "small",
  },
  {
    id: "deadline-list",
    name: "Upcoming deadlines",
    kind: "deadline",
    defaultSize: "medium",
  },
]

export function getWidgetById(id: WidgetId): WidgetDefinition | undefined {
  return WIDGET_REGISTRY.find((widget) => widget.id === id)
}
