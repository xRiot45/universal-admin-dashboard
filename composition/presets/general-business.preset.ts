import { createDashboardPreset } from "./create-preset"

export const generalBusinessPreset = createDashboardPreset({
  id: "general-business",
  name: "General Business",
  description: "A balanced workspace view for mixed teams.",
  defaultRange: 30,
  metrics: [
    {
      key: "revenue",
      label: "Revenue",
      format: "currency",
      aggregation: "sum",
      goodDirection: "up",
      emphasis: "primary",
    },
    {
      key: "activeUsers",
      label: "Active users",
      format: "number",
      aggregation: "latest",
      goodDirection: "up",
      emphasis: "secondary",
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
      key: "conversionRate",
      label: "Conversion rate",
      format: "percent",
      aggregation: "average",
      goodDirection: "up",
      emphasis: "secondary",
    },
  ],
  charts: {
    line: {
      metricKey: "revenue",
      label: "Revenue",
      format: "currency",
      aggregation: "sum",
      goodDirection: "up",
    },
  },
  widgets: [
    { widgetId: "metric-overview", title: "Business pulse" },
    { widgetId: "line-trend", title: "Revenue trend" },
    { widgetId: "activity-feed", title: "Team activity" },
    { widgetId: "recent-records", title: "Recent accounts" },
    { widgetId: "progress-list", title: "Operating plan" },
    {
      widgetId: "quick-actions",
      title: "Quick actions",
      size: "medium",
    },
  ],
  recordView: {
    title: "Recent accounts",
    columns: [
      { key: "name", label: "Account", format: "text" },
      { key: "status", label: "Status", format: "status" },
      { key: "date", label: "Updated", format: "date" },
    ],
  },
  quickActions: ["users", "reports", "files", "settings"],
})
