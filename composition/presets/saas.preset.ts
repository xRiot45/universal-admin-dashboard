import { createDashboardPreset } from "./create-preset"

export const saasPreset = createDashboardPreset({
  id: "saas",
  name: "SaaS",
  description: "Subscription health, product usage, and team activity.",
  defaultRange: 30,
  metrics: [
    {
      key: "mrr",
      label: "MRR",
      format: "currency",
      aggregation: "latest",
      goodDirection: "up",
      emphasis: "primary",
    },
    {
      key: "arr",
      label: "ARR",
      format: "currency",
      aggregation: "latest",
      goodDirection: "up",
      emphasis: "secondary",
    },
    {
      key: "activeSubscriptions",
      label: "Subscriptions",
      format: "number",
      aggregation: "latest",
      goodDirection: "up",
      emphasis: "secondary",
    },
    {
      key: "churnRate",
      label: "Churn rate",
      format: "percent",
      aggregation: "average",
      goodDirection: "down",
      emphasis: "secondary",
    },
  ],
  charts: {
    line: {
      metricKey: "mrr",
      label: "MRR",
      format: "currency",
      aggregation: "latest",
      goodDirection: "up",
    },
    donutCategorySet: "planMix",
    donutAggregation: "latest",
  },
  widgets: [
    { widgetId: "metric-overview", title: "Subscription health" },
    { widgetId: "line-trend", title: "MRR trend" },
    { widgetId: "donut-distribution", title: "Plan mix" },
    { widgetId: "activity-feed", title: "Account activity" },
    {
      widgetId: "progress-list",
      title: "Onboarding completion",
      size: "large",
    },
  ],
})
