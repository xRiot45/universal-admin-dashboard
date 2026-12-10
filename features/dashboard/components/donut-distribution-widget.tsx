"use client"

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts"

import { ChartCard } from "@/components/data-display/chart-card"
import { WidgetEmptyState } from "@/components/data-display/widget-empty-state"
import type { DashboardWidgetView } from "@/features/dashboard/types/dashboard.types"
import {
  formatCompactNumber,
  formatMetricValue,
} from "@/features/dashboard/utils/format"
import { ChartTooltip } from "@/features/dashboard/components/chart-tooltip"

const COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
]

type DonutView = Extract<DashboardWidgetView, { kind: "donut" }>

export function DonutDistributionWidget({ view }: { view: DonutView }) {
  const { segments, total } = view.data
  const summary = `${view.config.title}: ${segments
    .map(
      (segment) =>
        `${segment.label} ${formatMetricValue(segment.value, "number")}`
    )
    .join(", ")}.`

  return (
    <ChartCard
      title={view.config.title}
      description={view.config.description}
      summary={summary}
      className="min-h-72"
    >
      {segments.length === 0 ? (
        <WidgetEmptyState
          title="No distribution data"
          description="There is no category data for this range."
        />
      ) : (
        <div className="flex min-h-56 flex-col items-center gap-2 sm:flex-row">
          <div className="relative h-40 w-40 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart title={`${view.config.title} chart`}>
                <Pie
                  data={segments}
                  dataKey="value"
                  nameKey="label"
                  innerRadius="58%"
                  outerRadius="88%"
                  paddingAngle={2}
                  stroke="var(--background)"
                  strokeWidth={2}
                  isAnimationActive={false}
                >
                  {segments.map((segment, index) => (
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
                {formatCompactNumber(total)}
              </span>
            </div>
          </div>
          <ul className="min-w-0 flex-1 space-y-1.5 self-stretch sm:self-center">
            {segments.map((segment, index) => (
              <li
                key={segment.label}
                className="flex items-center justify-between gap-3 text-[11px]"
              >
                <span className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
                  <span
                    aria-hidden="true"
                    className="size-1.5 shrink-0 rounded-full"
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
