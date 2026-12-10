import { createDashboardPreset } from "./create-preset"

export const ecommercePreset = createDashboardPreset({
  id: "ecommerce",
  name: "E-commerce",
  description: "Orders, product mix, and recent store activity.",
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
      key: "orders",
      label: "Orders",
      format: "number",
      aggregation: "sum",
      goodDirection: "up",
      emphasis: "secondary",
    },
    {
      key: "averageOrderValue",
      label: "AOV",
      format: "currency",
      aggregation: "average",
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
    barCategorySet: "salesByCategory",
    barFormat: "currency",
    barAggregation: "sum",
    donutCategorySet: "orderChannels",
    donutAggregation: "sum",
  },
  widgets: [
    { widgetId: "metric-overview", title: "Store performance" },
    { widgetId: "bar-comparison", title: "Sales by category" },
    { widgetId: "donut-distribution", title: "Order channels" },
    { widgetId: "recent-records", title: "Recent orders" },
    { widgetId: "activity-feed", title: "Store activity" },
  ],
  recordView: {
    title: "Recent orders",
    columns: [
      { key: "name", label: "Order", format: "text" },
      { key: "status", label: "Status", format: "status" },
      { key: "amount", label: "Amount", format: "currency" },
    ],
  },
})
