import { createDashboardPreset } from "./create-preset"

export const crmPreset = createDashboardPreset({
  id: "crm",
  name: "CRM",
  description: "Pipeline activity, account movement, and follow-up work.",
  defaultDateRange: "Last 30 days",
  widgets: [
    { widgetId: "metric-overview" },
    { widgetId: "line-trend" },
    { widgetId: "bar-comparison" },
    { widgetId: "activity-feed" },
    { widgetId: "recent-records" },
  ],
})
