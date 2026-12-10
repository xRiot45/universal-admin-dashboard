"use client"

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { ChartCard } from "@/components/data-display/chart-card"
import { WidgetEmptyState } from "@/components/data-display/widget-empty-state"
import type { DashboardWidgetView } from "@/features/dashboard/types/dashboard.types"
import {
  formatDateShort,
  formatMetricValue,
} from "@/features/dashboard/utils/format"
import { ChartTooltip } from "@/features/dashboard/components/chart-tooltip"

type AreaView = Extract<DashboardWidgetView, { kind: "area" }>

export function AreaTrendWidget({ view }: { view: AreaView }) {
  const { data } = view
  const comparison =
    data.changePercent === null
      ? "No prior data."
      : `${data.changePercent.toFixed(1)}% vs previous period.`
  const summary = `${data.seriesLabel}: current ${formatMetricValue(
    data.currentValue,
    data.format
  )}, previous ${formatMetricValue(
    data.previousValue,
    data.format
  )}. ${comparison}`

  return (
    <ChartCard
      title={view.config.title}
      description={view.config.description}
      summary={summary}
      className="min-h-80"
    >
      {data.points.length < 2 ? (
        <WidgetEmptyState
          title="No trend data"
          description="There is not enough data for this range."
        />
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data.points}
              title={`${view.config.title} chart`}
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
                  formatMetricValue(value, data.format)
                }
                domain={["auto", "auto"]}
              />
              <Tooltip
                content={<ChartTooltip format={data.format} />}
                cursor={{ stroke: "var(--border)" }}
              />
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
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartCard>
  )
}
