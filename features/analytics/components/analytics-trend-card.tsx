"use client"

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { ChartCard } from "@/components/data-display/chart-card"
import { WidgetEmptyState } from "@/components/data-display/widget-empty-state"
import {
  DashboardTrendData,
  formatDateShort,
  formatMetricValue,
} from "@/features/dashboard"
import { ChartTooltip } from "@/features/dashboard"

export function AnalyticsTrendCard({ trend }: { trend: DashboardTrendData }) {
  const comparison =
    trend.changePercent === null
      ? "No prior data."
      : `${trend.changePercent.toFixed(1)}% vs previous period.`
  const summary = `${trend.seriesLabel}: current ${formatMetricValue(
    trend.currentValue,
    trend.format
  )}, previous ${formatMetricValue(
    trend.previousValue,
    trend.format
  )}. ${comparison}`

  return (
    <ChartCard
      title={`${trend.seriesLabel} trend`}
      description="Current period compared with the previous period."
      summary={summary}
      className="min-h-80"
    >
      {trend.points.length < 2 ? (
        <WidgetEmptyState
          title="No trend data"
          description="There is not enough data for this range."
        />
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={trend.points}
              title={`${trend.seriesLabel} trend chart`}
              margin={{ top: 8, right: 10, bottom: 0, left: 0 }}
            >
              <CartesianGrid
                stroke="var(--border)"
                strokeDasharray="3 4"
                vertical={false}
              />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                minTickGap={28}
                tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                tickFormatter={formatDateShort}
              />
              <YAxis
                width={42}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                tickFormatter={(value: number) =>
                  formatMetricValue(value, trend.format)
                }
                domain={["auto", "auto"]}
              />
              <Tooltip content={<ChartTooltip format={trend.format} />} />
              <Area
                type="monotone"
                dataKey="current"
                name="Current period"
                stroke="var(--chart-1)"
                fill="var(--chart-1)"
                fillOpacity={0.12}
                strokeWidth={2}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="previous"
                name="Previous period"
                stroke="var(--chart-2)"
                strokeWidth={1.5}
                strokeDasharray="5 4"
                dot={false}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartCard>
  )
}
