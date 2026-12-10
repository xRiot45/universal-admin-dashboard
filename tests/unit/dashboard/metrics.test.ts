import { describe, expect, it } from "vitest"

import type {
  DashboardCategorySet,
  DashboardMetricConfig,
  DashboardMetricDay,
  DashboardPeriod,
} from "@/features/dashboard/types/dashboard.types"
import {
  aggregateMetric,
  buildCategoryComparison,
  buildDistribution,
  buildMetricValue,
  buildTrendData,
  getChangePercent,
} from "@/features/dashboard/utils/metrics"

const REVENUE: DashboardMetricConfig = {
  key: "revenue",
  label: "Revenue",
  format: "currency",
  aggregation: "sum",
  goodDirection: "up",
  emphasis: "primary",
}

const PERIOD: DashboardPeriod = {
  range: 7,
  rangeLabel: "Last 3 days",
  from: "2026-12-06",
  to: "2026-12-08",
  previousFrom: "2026-12-03",
  previousTo: "2026-12-05",
}

const CURRENT: DashboardMetricDay[] = [
  { date: "2026-12-06", values: { revenue: 100, activeUsers: 20 } },
  { date: "2026-12-07", values: { revenue: 200, activeUsers: 24 } },
  { date: "2026-12-08", values: { revenue: 300, activeUsers: 22 } },
]

const PREVIOUS: DashboardMetricDay[] = [
  { date: "2026-12-03", values: { revenue: 50, activeUsers: 18 } },
  { date: "2026-12-04", values: { revenue: 50, activeUsers: 19 } },
  { date: "2026-12-05", values: { revenue: 50, activeUsers: 20 } },
]

describe("dashboard metric helpers", () => {
  it("aggregates sum, average, and latest values", () => {
    expect(aggregateMetric(CURRENT, "revenue", "sum")).toBe(600)
    expect(aggregateMetric(CURRENT, "activeUsers", "average")).toBe(22)
    expect(aggregateMetric(CURRENT, "activeUsers", "latest")).toBe(22)
    expect(aggregateMetric(CURRENT, "orders", "sum")).toBe(0)
  })

  it("computes change percentages and handles zero previous values", () => {
    expect(getChangePercent(600, 500)).toBe(20)
    expect(getChangePercent(600, 0)).toBeNull()
  })

  it("builds a metric value with previous comparison", () => {
    const metric = buildMetricValue(
      REVENUE,
      CURRENT,
      PREVIOUS,
      "vs previous 3 days"
    )

    expect(metric).toMatchObject({
      key: "revenue",
      value: 600,
      previousValue: 150,
      changePercent: 300,
      comparisonLabel: "vs previous 3 days",
    })
  })

  it("builds aligned trend data and category comparisons", () => {
    const trend = buildTrendData(
      {
        metricKey: "revenue",
        label: "Revenue",
        format: "currency",
        aggregation: "sum",
        goodDirection: "up",
      },
      CURRENT,
      PREVIOUS
    )

    expect(trend.points).toHaveLength(3)
    expect(trend.points[2]).toEqual({
      date: "2026-12-08",
      current: 300,
      previous: 50,
    })
    expect(trend.currentValue).toBe(600)
    expect(trend.previousValue).toBe(150)

    const categorySet: DashboardCategorySet = {
      id: "channels",
      categories: ["Direct", "Social"],
      days: [
        { date: "2026-12-06", values: { Direct: 10, Social: 2 } },
        { date: "2026-12-07", values: { Direct: 20, Social: 4 } },
        { date: "2026-12-08", values: { Direct: 30, Social: 6 } },
        { date: "2026-12-04", values: { Direct: 5, Social: 1 } },
      ],
    }

    expect(buildCategoryComparison(categorySet, PERIOD)).toEqual([
      { label: "Direct", current: 60, previous: 5 },
      { label: "Social", current: 12, previous: 1 },
    ])
    expect(buildDistribution(categorySet, PERIOD)).toEqual([
      { label: "Direct", value: 60 },
      { label: "Social", value: 12 },
    ])
    expect(buildCategoryComparison(categorySet, PERIOD, "latest")).toEqual([
      { label: "Direct", current: 30, previous: 5 },
      { label: "Social", current: 6, previous: 1 },
    ])
    expect(buildDistribution(categorySet, PERIOD, "latest")).toEqual([
      { label: "Direct", value: 30 },
      { label: "Social", value: 6 },
    ])
  })
})
