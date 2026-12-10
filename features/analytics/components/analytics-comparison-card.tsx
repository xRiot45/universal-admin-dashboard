"use client"

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { ChartCard } from "@/components/data-display/chart-card"
import { WidgetEmptyState } from "@/components/data-display/widget-empty-state"
import { formatMetricValue } from "@/features/dashboard"
import { ChartTooltip } from "@/features/dashboard"

import type { AnalyticsSnapshot } from "../types/analytics.types"

export function AnalyticsComparisonCard({
  comparison,
}: {
  comparison: NonNullable<AnalyticsSnapshot["comparison"]>
}) {
  const currentTotal = comparison.rows.reduce(
    (sum, row) => sum + row.current,
    0
  )
  const previousTotal = comparison.rows.reduce(
    (sum, row) => sum + row.previous,
    0
  )

  return (
    <ChartCard
      title="Current vs previous"
      description="Category totals for the selected period."
      summary={`Current total ${formatMetricValue(
        currentTotal,
        comparison.format
      )}, previous total ${formatMetricValue(
        previousTotal,
        comparison.format
      )}.`}
      className="min-h-80"
    >
      {comparison.rows.length === 0 ? (
        <WidgetEmptyState
          title="No comparison data"
          description="This preset has no category comparison for the range."
        />
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={comparison.rows}
              title="Current versus previous period chart"
              margin={{ top: 8, right: 10, bottom: 0, left: 0 }}
            >
              <CartesianGrid
                stroke="var(--border)"
                strokeDasharray="3 4"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
              />
              <YAxis
                width={42}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                tickFormatter={(value: number) =>
                  formatMetricValue(value, comparison.format)
                }
              />
              <Tooltip
                content={
                  <ChartTooltip format={comparison.format} labelMode="text" />
                }
                cursor={{ fill: "var(--muted)", opacity: 0.35 }}
              />
              <Legend
                iconType="square"
                wrapperStyle={{
                  fontSize: 11,
                  color: "var(--muted-foreground)",
                }}
              />
              <Bar
                dataKey="current"
                name="Current"
                fill="var(--chart-1)"
                radius={[4, 4, 0, 0]}
                isAnimationActive={false}
              />
              <Bar
                dataKey="previous"
                name="Previous"
                fill="var(--chart-2)"
                radius={[4, 4, 0, 0]}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartCard>
  )
}
