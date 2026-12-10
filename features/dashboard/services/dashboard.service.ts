import { getDashboardPreset } from "@/composition/presets"
import type { DashboardWidgetConfig } from "@/composition/presets/preset.types"
import type {
  DashboardFixture,
  DashboardQuery,
  DashboardResult,
  DashboardWidgetView,
} from "@/features/dashboard/types/dashboard.types"
import type { WidgetDefinition } from "@/composition/registries/widget.registry"
import { getWidgetById } from "@/composition/registries/widget.registry"
import type { DashboardRepository } from "@/features/dashboard/repositories/dashboard.repository"
import { DEMO_NOW } from "@/infrastructure/mock/datasets/shared"
import {
  getDashboardPeriod,
  toDateOnly,
} from "@/features/dashboard/utils/date-range"
import {
  buildCategoryComparison,
  buildDistribution,
  buildMetricValue,
  buildTrendData,
} from "@/features/dashboard/utils/metrics"

const ERROR_MESSAGE = "Dashboard data could not be loaded."

function filterDays(
  days: DashboardFixture["metricDays"],
  from: string,
  to: string
) {
  return days.filter((day) => day.date >= from && day.date <= to)
}

export class DashboardService {
  constructor(private readonly repository: DashboardRepository) {}

  async getDashboard(query: DashboardQuery): Promise<DashboardResult> {
    const preset = getDashboardPreset(query.presetId)

    if (!preset) {
      return { status: "error", message: ERROR_MESSAGE, retryable: true }
    }

    if (query.previewState === "error") {
      return { status: "error", message: ERROR_MESSAGE, retryable: true }
    }

    if (query.previewState === "empty") {
      return {
        status: "empty",
        preset,
        period: getDashboardPeriod(DEMO_NOW, query.range),
      }
    }

    try {
      const fixture = await this.repository.getFixture(query.presetId)
      const period = getDashboardPeriod(fixture.asOf, query.range)
      const currentDays = filterDays(fixture.metricDays, period.from, period.to)
      const previousDays = filterDays(
        fixture.metricDays,
        period.previousFrom,
        period.previousTo
      )
      const comparisonLabel = `vs previous ${query.range} days`

      const widgets = preset.widgets
        .filter((widget) => widget.visible)
        .sort((a, b) => a.order - b.order)
        .flatMap((widget) => {
          const definition = getWidgetById(widget.widgetId)

          if (!definition) {
            return []
          }

          const view = this.buildWidgetView({
            widget,
            definition,
            preset,
            fixture,
            period,
            currentDays,
            previousDays,
            comparisonLabel,
          })

          return view ? [view] : []
        })

      return {
        status: "ready",
        snapshot: {
          preset,
          period,
          asOf: fixture.asOf,
          widgets,
        },
      }
    } catch {
      return { status: "error", message: ERROR_MESSAGE, retryable: true }
    }
  }

  private buildWidgetView({
    widget,
    definition,
    preset,
    fixture,
    period,
    currentDays,
    previousDays,
    comparisonLabel,
  }: {
    widget: DashboardWidgetConfig
    definition: WidgetDefinition
    preset: NonNullable<ReturnType<typeof getDashboardPreset>>
    fixture: DashboardFixture
    period: ReturnType<typeof getDashboardPeriod>
    currentDays: DashboardFixture["metricDays"]
    previousDays: DashboardFixture["metricDays"]
    comparisonLabel: string
  }): DashboardWidgetView | null {
    switch (definition.kind) {
      case "metric":
        return {
          kind: "metric",
          config: widget,
          data: {
            metrics: preset.metrics.map((metric) =>
              buildMetricValue(
                metric,
                currentDays,
                previousDays,
                comparisonLabel
              )
            ),
          },
        }

      case "line":
      case "area": {
        const config =
          definition.kind === "line" ? preset.charts.line : preset.charts.area

        if (!config) {
          return null
        }

        return {
          kind: definition.kind,
          config: widget,
          data: buildTrendData(config, currentDays, previousDays),
        }
      }

      case "bar": {
        const categorySet = fixture.categorySets.find(
          (item) => item.id === preset.charts.barCategorySet
        )

        if (!categorySet) {
          return null
        }

        return {
          kind: "bar",
          config: widget,
          data: {
            categories: buildCategoryComparison(
              categorySet,
              period,
              preset.charts.barAggregation ?? "sum"
            ),
            format: preset.charts.barFormat ?? "number",
          },
        }
      }

      case "donut": {
        const categorySet = fixture.categorySets.find(
          (item) => item.id === preset.charts.donutCategorySet
        )

        if (!categorySet) {
          return null
        }

        const segments = buildDistribution(
          categorySet,
          period,
          preset.charts.donutAggregation ?? "sum"
        )

        return {
          kind: "donut",
          config: widget,
          data: {
            segments,
            total: segments.reduce((sum, segment) => sum + segment.value, 0),
          },
        }
      }

      case "activity": {
        const items = fixture.activities
          .filter((item) => {
            const date = toDateOnly(item.createdAt)
            return date >= period.from && date <= period.to
          })
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .slice(0, 6)

        return {
          kind: "activity",
          config: widget,
          data: { items },
        }
      }

      case "table": {
        if (!preset.recordView) {
          return null
        }

        const rows = fixture.records
          .filter((row) => {
            const date = row.values.date
            return (
              typeof date === "string" &&
              date >= period.from &&
              date <= period.to
            )
          })
          .sort((a, b) =>
            String(b.values.date ?? "").localeCompare(
              String(a.values.date ?? "")
            )
          )
          .slice(0, 5)

        return {
          kind: "table",
          config: widget,
          data: { columns: preset.recordView.columns, rows },
        }
      }

      case "progress":
        return {
          kind: "progress",
          config: widget,
          data: { items: fixture.progress.slice(0, 4) },
        }

      case "actions":
        return {
          kind: "actions",
          config: widget,
          data: { moduleIds: preset.quickActions ?? [] },
        }

      case "deadline": {
        const items = [...fixture.deadlines]
          .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
          .slice(0, 5)

        return {
          kind: "deadline",
          config: widget,
          data: { items },
        }
      }
    }
  }
}
