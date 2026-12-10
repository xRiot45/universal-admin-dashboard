import { createDashboardPreset } from "./create-preset"

export const crmPreset = createDashboardPreset({
  id: "crm",
  name: "CRM",
  description: "Pipeline activity, account movement, and follow-up work.",
  defaultRange: 30,
  metrics: [
    {
      key: "pipelineValue",
      label: "Pipeline value",
      format: "currency",
      aggregation: "latest",
      goodDirection: "up",
      emphasis: "primary",
    },
    {
      key: "leads",
      label: "Leads",
      format: "number",
      aggregation: "sum",
      goodDirection: "up",
      emphasis: "secondary",
    },
    {
      key: "customers",
      label: "Customers",
      format: "number",
      aggregation: "latest",
      goodDirection: "up",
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
      metricKey: "leads",
      label: "Leads",
      format: "number",
      aggregation: "sum",
      goodDirection: "up",
    },
    barCategorySet: "pipelineByStage",
    barFormat: "currency",
    barAggregation: "latest",
  },
  widgets: [
    { widgetId: "metric-overview", title: "Pipeline health" },
    { widgetId: "line-trend", title: "Lead trend" },
    { widgetId: "bar-comparison", title: "Pipeline by stage" },
    { widgetId: "activity-feed", title: "Follow-up activity" },
    { widgetId: "recent-records", title: "Recent deals", size: "large" },
  ],
  recordView: {
    title: "Recent deals",
    columns: [
      { key: "name", label: "Lead", format: "text" },
      { key: "stage", label: "Stage", format: "text" },
      { key: "amount", label: "Value", format: "currency" },
    ],
  },
})
