import { createDashboardPreset } from "./create-preset"

export const generalBusinessPreset = createDashboardPreset({
  id: "general-business",
  name: "General Business",
  description: "A balanced workspace view for mixed teams.",
  defaultDateRange: "Last 30 days",
  widgets: [
    { widgetId: "metric-overview" },
    { widgetId: "line-trend" },
    { widgetId: "activity-feed" },
    { widgetId: "recent-records" },
    { widgetId: "progress-list" },
  ],
})
