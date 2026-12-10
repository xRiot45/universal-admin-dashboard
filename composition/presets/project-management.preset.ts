import { createDashboardPreset } from "./create-preset"

export const projectManagementPreset = createDashboardPreset({
  id: "project-management",
  name: "Project Management",
  description: "Delivery progress, deadlines, and team activity.",
  defaultRange: 14,
  metrics: [
    {
      key: "activeProjects",
      label: "Active projects",
      format: "number",
      aggregation: "latest",
      goodDirection: "up",
      emphasis: "primary",
    },
    {
      key: "openTasks",
      label: "Open tasks",
      format: "number",
      aggregation: "latest",
      goodDirection: "down",
      emphasis: "secondary",
    },
    {
      key: "onTimeRate",
      label: "On-time rate",
      format: "percent",
      aggregation: "average",
      goodDirection: "up",
      emphasis: "secondary",
    },
    {
      key: "overdueTasks",
      label: "Overdue tasks",
      format: "number",
      aggregation: "latest",
      goodDirection: "down",
      emphasis: "secondary",
    },
  ],
  charts: {
    barCategorySet: "tasksByStatus",
    barFormat: "number",
    barAggregation: "latest",
  },
  widgets: [
    { widgetId: "metric-overview", title: "Delivery pulse" },
    { widgetId: "progress-list", title: "Project progress" },
    { widgetId: "deadline-list", title: "Upcoming deadlines" },
    { widgetId: "activity-feed", title: "Team activity" },
    { widgetId: "bar-comparison", title: "Tasks by status" },
  ],
})
