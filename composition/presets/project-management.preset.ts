import { createDashboardPreset } from "./create-preset"

export const projectManagementPreset = createDashboardPreset({
  id: "project-management",
  name: "Project Management",
  description: "Delivery progress, deadlines, and team activity.",
  defaultDateRange: "Last 14 days",
  widgets: [
    { widgetId: "metric-overview" },
    { widgetId: "progress-list" },
    { widgetId: "deadline-list" },
    { widgetId: "activity-feed" },
    { widgetId: "bar-comparison" },
  ],
})
