import { createDashboardPreset } from "./create-preset"

export const financePreset = createDashboardPreset({
  id: "finance",
  name: "Finance",
  description: "Revenue movement, comparisons, and operating progress.",
  defaultRange: 90,
  metrics: [
    {
      key: "cashBalance",
      label: "Cash balance",
      format: "currency",
      aggregation: "latest",
      goodDirection: "up",
      emphasis: "primary",
    },
    {
      key: "income",
      label: "Income",
      format: "currency",
      aggregation: "sum",
      goodDirection: "up",
      emphasis: "secondary",
    },
    {
      key: "expenses",
      label: "Expenses",
      format: "currency",
      aggregation: "sum",
      goodDirection: "down",
      emphasis: "secondary",
    },
    {
      key: "netProfit",
      label: "Net profit",
      format: "currency",
      aggregation: "sum",
      goodDirection: "up",
      emphasis: "secondary",
    },
  ],
  charts: {
    area: {
      metricKey: "cashFlow",
      label: "Net cash flow",
      format: "currency",
      aggregation: "sum",
      goodDirection: "up",
    },
    barCategorySet: "incomeVsExpenses",
    barFormat: "currency",
    barAggregation: "sum",
  },
  widgets: [
    { widgetId: "metric-overview", title: "Financial position" },
    { widgetId: "area-trend", title: "Net cash flow" },
    { widgetId: "bar-comparison", title: "Income vs expenses" },
    { widgetId: "recent-records", title: "Recent transactions" },
    { widgetId: "progress-list", title: "Budget usage", size: "large" },
  ],
  recordView: {
    title: "Recent transactions",
    columns: [
      { key: "name", label: "Transaction", format: "text" },
      { key: "category", label: "Category", format: "text" },
      { key: "amount", label: "Amount", format: "currency" },
    ],
  },
})
