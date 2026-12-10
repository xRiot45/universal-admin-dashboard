import type { DashboardService } from "@/features/dashboard/services/dashboard.service"
import type {
  AnalyticsComparisonRow,
  AnalyticsQuery,
  AnalyticsResult,
} from "../types/analytics.types"

function changePercent(current: number, previous: number): number | null {
  if (previous === 0) {
    return null
  }

  return ((current - previous) / previous) * 100
}

export class AnalyticsService {
  constructor(private readonly dashboard: DashboardService) {}

  async getSnapshot(query: AnalyticsQuery): Promise<AnalyticsResult> {
    const result = await this.dashboard.getDashboard(query)

    if (result.status === "error") {
      return {
        status: "error",
        message: result.message,
        retryable: true,
      }
    }

    if (result.status === "empty") {
      return {
        status: "empty",
        preset: result.preset,
        period: result.period,
      }
    }

    const widgets = result.snapshot.widgets
    const metricWidget = widgets.find((widget) => widget.kind === "metric")
    const trendWidget =
      widgets.find((widget) => widget.kind === "line") ??
      widgets.find((widget) => widget.kind === "area")
    const barWidget = widgets.find((widget) => widget.kind === "bar")
    const donutWidget = widgets.find((widget) => widget.kind === "donut")

    const metrics =
      metricWidget?.kind === "metric" ? metricWidget.data.metrics : []
    const trend =
      trendWidget?.kind === "line" || trendWidget?.kind === "area"
        ? trendWidget.data
        : null
    const comparison =
      barWidget?.kind === "bar"
        ? {
            format: barWidget.data.format,
            rows: barWidget.data.categories.map<AnalyticsComparisonRow>(
              (category) => ({
                label: category.label,
                current: category.current,
                previous: category.previous,
                changePercent: changePercent(
                  category.current,
                  category.previous
                ),
              })
            ),
          }
        : null
    const distribution =
      donutWidget?.kind === "donut"
        ? {
            segments: donutWidget.data.segments,
            total: donutWidget.data.total,
            format: "number" as const,
          }
        : null

    if (metrics.length === 0 && !trend && !comparison && !distribution) {
      return {
        status: "empty",
        preset: result.snapshot.preset,
        period: result.snapshot.period,
      }
    }

    return {
      status: "ready",
      snapshot: {
        preset: result.snapshot.preset,
        period: result.snapshot.period,
        comparisonLabel:
          metrics[0]?.comparisonLabel ?? `vs previous ${query.range} days`,
        metrics,
        trend,
        comparison,
        distribution,
      },
    }
  }
}
