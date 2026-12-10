import type { DashboardChartMetricConfig } from "@/composition/presets/preset.types"
import type {
  DashboardCategoryComparison,
  DashboardCategorySet,
  DashboardDistributionSegment,
  DashboardMetricConfig,
  DashboardMetricDay,
  DashboardMetricValue,
  DashboardPeriod,
  DashboardTrendData,
  DashboardTrendPoint,
} from "@/features/dashboard/types/dashboard.types"
import { isDateInRange } from "@/features/dashboard/utils/date-range"

export function aggregateMetric(
  days: DashboardMetricDay[],
  key: DashboardMetricConfig["key"],
  aggregation: DashboardMetricConfig["aggregation"]
): number {
  const values = days
    .map((day) => day.values[key])
    .filter((value): value is number => typeof value === "number")

  if (values.length === 0) {
    return 0
  }

  if (aggregation === "latest") {
    return values[values.length - 1] ?? 0
  }

  if (aggregation === "average") {
    return values.reduce((sum, value) => sum + value, 0) / values.length
  }

  return values.reduce((sum, value) => sum + value, 0)
}

export function getChangePercent(
  current: number,
  previous: number
): number | null {
  if (previous === 0) {
    return null
  }

  return ((current - previous) / previous) * 100
}

export function buildMetricValue(
  config: DashboardMetricConfig,
  currentDays: DashboardMetricDay[],
  previousDays: DashboardMetricDay[],
  comparisonLabel: string
): DashboardMetricValue {
  const value = aggregateMetric(currentDays, config.key, config.aggregation)
  const previousValue = aggregateMetric(
    previousDays,
    config.key,
    config.aggregation
  )

  return {
    key: config.key,
    label: config.label,
    format: config.format,
    goodDirection: config.goodDirection,
    emphasis: config.emphasis,
    value,
    previousValue,
    changePercent: getChangePercent(value, previousValue),
    comparisonLabel,
  }
}

export function buildTrendData(
  config: DashboardChartMetricConfig,
  currentDays: DashboardMetricDay[],
  previousDays: DashboardMetricDay[]
): DashboardTrendData {
  const points: DashboardTrendPoint[] = currentDays.map((day, index) => ({
    date: day.date,
    current: day.values[config.metricKey] ?? 0,
    previous: previousDays[index]?.values[config.metricKey] ?? 0,
  }))
  const currentValue = aggregateMetric(
    currentDays,
    config.metricKey,
    config.aggregation
  )
  const previousValue = aggregateMetric(
    previousDays,
    config.metricKey,
    config.aggregation
  )

  return {
    metricKey: config.metricKey,
    seriesLabel: config.label,
    format: config.format,
    points,
    currentValue,
    previousValue,
    changePercent: getChangePercent(currentValue, previousValue),
  }
}

function aggregateCategoryValues(
  categorySet: DashboardCategorySet,
  period: Pick<DashboardPeriod, "from" | "to">,
  aggregation: "sum" | "latest"
): Record<string, number> {
  const days = categorySet.days.filter((day) =>
    isDateInRange(day.date, period.from, period.to)
  )
  const source = aggregation === "latest" ? days.slice(-1) : days

  return source.reduce<Record<string, number>>((totals, day) => {
    for (const category of categorySet.categories) {
      totals[category] = (totals[category] ?? 0) + (day.values[category] ?? 0)
    }

    return totals
  }, {})
}

export function buildCategoryComparison(
  categorySet: DashboardCategorySet,
  period: DashboardPeriod,
  aggregation: "sum" | "latest" = "sum"
): DashboardCategoryComparison[] {
  const current = aggregateCategoryValues(categorySet, period, aggregation)
  const previous = aggregateCategoryValues(
    categorySet,
    {
      from: period.previousFrom,
      to: period.previousTo,
    },
    aggregation
  )

  return categorySet.categories.map((label) => ({
    label,
    current: current[label] ?? 0,
    previous: previous[label] ?? 0,
  }))
}

export function buildDistribution(
  categorySet: DashboardCategorySet,
  period: Pick<DashboardPeriod, "from" | "to">,
  aggregation: "sum" | "latest" = "sum"
): DashboardDistributionSegment[] {
  const totals = aggregateCategoryValues(categorySet, period, aggregation)

  return categorySet.categories
    .map((label) => ({ label, value: totals[label] ?? 0 }))
    .filter((segment) => segment.value > 0)
}
