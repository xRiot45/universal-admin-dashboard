"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { UsageMetric } from "@/features/billing/types/billing.types"
import {
  formatUsageValue,
  usagePercent,
} from "@/features/billing/utils/billing-format"

export function UsageMeters({ metrics }: { metrics: UsageMetric[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Usage</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {metrics.map((metric) => {
          const percent = usagePercent(metric)

          return (
            <div key={metric.id}>
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="font-medium">{metric.label}</span>
                <span className="text-muted-foreground tabular-nums">
                  {formatUsageValue(metric)} / {metric.limit}{" "}
                  {metric.unit === "calls" ? "" : metric.unit}
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={`${metric.label} usage`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted"
              >
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-300 motion-reduce:transition-none"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <p className="mt-1 text-[10px] text-muted-foreground">
                {percent}% of the included limit
              </p>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
