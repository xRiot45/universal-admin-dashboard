"use client"

import { MetricCard } from "@/components/data-display/metric-card"
import type { DashboardWidgetView } from "@/features/dashboard/types/dashboard.types"
import { formatMetricValue } from "@/features/dashboard/utils/format"
import { cn } from "@/lib/utils"

type MetricView = Extract<DashboardWidgetView, { kind: "metric" }>

export function MetricOverviewWidget({ view }: { view: MetricView }) {
  const primary =
    view.data.metrics.find((metric) => metric.emphasis === "primary") ??
    view.data.metrics[0]
  const secondary = view.data.metrics.filter(
    (metric) => metric.key !== primary?.key
  )

  if (!primary) {
    return null
  }

  return (
    <section className="h-full overflow-hidden rounded-xl border border-border/70 bg-card text-card-foreground">
      <h2 className="sr-only">{view.config.title}</h2>
      <div className="grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.6fr)]">
        <div className="bg-primary p-5 text-primary-foreground sm:p-6">
          <MetricCard
            label={primary.label}
            value={formatMetricValue(primary.value, primary.format)}
            change={primary.changePercent}
            changeLabel={primary.comparisonLabel}
            goodDirection={primary.goodDirection}
            emphasis="primary"
          />
        </div>

        <div className="grid gap-5 p-5 sm:grid-cols-3 sm:gap-4 sm:p-6">
          {secondary.map((metric, index) => (
            <div
              key={metric.key}
              className={cn(
                index > 0 && "sm:border-l sm:border-border/60 sm:pl-4"
              )}
            >
              <MetricCard
                label={metric.label}
                value={formatMetricValue(metric.value, metric.format)}
                change={metric.changePercent}
                changeLabel={metric.comparisonLabel}
                goodDirection={metric.goodDirection}
                emphasis="secondary"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
