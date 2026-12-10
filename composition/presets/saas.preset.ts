import { createDashboardPreset } from "./create-preset"

export const saasPreset = createDashboardPreset({
  id: "saas",
  name: "SaaS",
  description: "Subscription health, product usage, and team activity.",
  defaultDateRange: "Last 30 days",
  widgets: [
    { widgetId: "metric-overview" },
    { widgetId: "line-trend" },
    { widgetId: "donut-distribution" },
    { widgetId: "activity-feed" },
    { widgetId: "progress-list" },
  ],
})
