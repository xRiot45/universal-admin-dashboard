"use client"

import { MetricCard } from "@/components/data-display/metric-card"
import { DashboardMetricValue, formatMetricValue } from "@/features/dashboard"
import { cn } from "@/lib/utils"

export function AnalyticsKpiGrid({
  metrics,
}: {
  metrics: DashboardMetricValue[]
}) {
  if (metrics.length === 0) {
    return null
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => {
        const primary = metric.emphasis === "primary"

        return (
          <div
            key={metric.key}
            className={cn(
              "rounded-xl border p-4",
              primary
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border/70 bg-card"
            )}
          >
            <MetricCard
              label={metric.label}
              value={formatMetricValue(metric.value, metric.format)}
              change={metric.changePercent}
              changeLabel={metric.comparisonLabel}
              goodDirection={metric.goodDirection}
              emphasis={metric.emphasis}
            />
          </div>
        )
      })}
    </div>
  )
}
