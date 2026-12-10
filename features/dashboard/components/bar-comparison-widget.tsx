"use client"

import {
  Bar,
  BarChart,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { ChartCard } from "@/components/data-display/chart-card"
import { WidgetEmptyState } from "@/components/data-display/widget-empty-state"
import type { DashboardWidgetView } from "@/features/dashboard/types/dashboard.types"
import { formatMetricValue } from "@/features/dashboard/utils/format"
import { ChartTooltip } from "@/features/dashboard/components/chart-tooltip"

type BarView = Extract<DashboardWidgetView, { kind: "bar" }>

export function BarComparisonWidget({ view }: { view: BarView }) {
  const { categories, format } = view.data
  const currentTotal = categories.reduce((sum, item) => sum + item.current, 0)
  const previousTotal = categories.reduce((sum, item) => sum + item.previous, 0)
  const summary = `Current total ${formatMetricValue(
    currentTotal,
    format
  )}, previous total ${formatMetricValue(previousTotal, format)}.`

  return (
    <ChartCard
      title={view.config.title}
      description={view.config.description}
      summary={summary}
      className="min-h-72"
    >
      {categories.every((item) => item.current === 0 && item.previous === 0) ? (
        <WidgetEmptyState
          title="No comparison data"
          description="There is no category data for this range."
        />
      ) : (
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={categories}
              title={`${view.config.title} chart`}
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
                  formatMetricValue(value, format)
                }
              />
              <Tooltip
                content={<ChartTooltip format={format} labelMode="text" />}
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
                name="Current period"
                fill="var(--chart-1)"
                radius={[2, 2, 0, 0]}
                isAnimationActive={false}
              />
              <Bar
                dataKey="previous"
                name="Previous period"
                fill="var(--chart-2)"
                radius={[2, 2, 0, 0]}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartCard>
  )
}
