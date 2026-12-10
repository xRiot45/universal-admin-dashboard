import { createDashboardPreset } from "./create-preset"

export const ecommercePreset = createDashboardPreset({
  id: "ecommerce",
  name: "E-commerce",
  description: "Orders, product mix, and recent store activity.",
  defaultDateRange: "Last 30 days",
  widgets: [
    { widgetId: "metric-overview" },
    { widgetId: "bar-comparison" },
    { widgetId: "donut-distribution" },
    { widgetId: "recent-records" },
    { widgetId: "activity-feed" },
  ],
})
