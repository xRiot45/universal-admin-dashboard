import { createDashboardPreset } from "./create-preset"

export const financePreset = createDashboardPreset({
  id: "finance",
  name: "Finance",
  description: "Revenue movement, comparisons, and operating progress.",
  defaultDateRange: "Last 90 days",
  widgets: [
    { widgetId: "metric-overview" },
    { widgetId: "area-trend" },
    { widgetId: "bar-comparison" },
    { widgetId: "recent-records" },
    { widgetId: "progress-list" },
  ],
})
