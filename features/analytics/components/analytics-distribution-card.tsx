"use client"

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts"

import { ChartCard } from "@/components/data-display/chart-card"
import { WidgetEmptyState } from "@/components/data-display/widget-empty-state"
import { formatCompactNumber, formatMetricValue } from "@/features/dashboard"
import { ChartTooltip } from "@/features/dashboard"

import type { AnalyticsSnapshot } from "../types/analytics.types"

const COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
]

export function AnalyticsDistributionCard({
  distribution,
}: {
  distribution: NonNullable<AnalyticsSnapshot["distribution"]>
}) {
  const summary = distribution.segments
    .map(
      (segment) =>
        `${segment.label} ${formatMetricValue(segment.value, "number")}`
    )
    .join(", ")

  return (
    <ChartCard
      title="Distribution"
      description="Share of the selected category set."
      summary={summary}
      className="min-h-80"
    >
      {distribution.segments.length === 0 ? (
        <WidgetEmptyState
          title="No distribution data"
          description="This preset has no distribution for the range."
        />
      ) : (
        <div className="flex min-h-56 flex-col items-center gap-3 sm:flex-row">
          <div className="relative h-40 w-40 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart title="Analytics distribution chart">
                <Pie
                  data={distribution.segments}
                  dataKey="value"
                  nameKey="label"
                  innerRadius="58%"
                  outerRadius="88%"
                  paddingAngle={2}
                  stroke="var(--background)"
                  strokeWidth={2}
                  isAnimationActive={false}
                >
                  {distribution.segments.map((segment, index) => (
                    <Cell
                      key={segment.label}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  content={<ChartTooltip format="number" labelMode="text" />}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[10px] text-muted-foreground">Total</span>
              <span className="text-base font-semibold tabular-nums">
                {formatCompactNumber(distribution.total)}
              </span>
            </div>
          </div>
          <ul className="min-w-0 flex-1 space-y-2 self-stretch sm:self-center">
            {distribution.segments.map((segment, index) => (
              <li
                key={segment.label}
                className="flex items-center justify-between gap-3 text-xs"
              >
                <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
                  <span
                    aria-hidden="true"
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span className="truncate">{segment.label}</span>
                </span>
                <span className="font-medium tabular-nums">
                  {formatMetricValue(segment.value, "number")}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </ChartCard>
  )
}
