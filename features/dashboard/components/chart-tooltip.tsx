"use client"

import type { DashboardMetricFormat } from "@/features/dashboard/types/dashboard.types"
import {
  formatDateShort,
  formatMetricValue,
} from "@/features/dashboard/utils/format"

interface ChartTooltipProps {
  active?: boolean
  label?: string | number
  payload?: Array<{
    name?: string
    value?: number
    color?: string
    dataKey?: string
  }>
  format: DashboardMetricFormat
  labelMode?: "date" | "text"
}

export function ChartTooltip({
  active,
  label,
  payload,
  format,
  labelMode = "date",
}: ChartTooltipProps) {
  if (!active || !payload?.length) {
    return null
  }

  const heading =
    labelMode === "date" && typeof label === "string"
      ? formatDateShort(label)
      : String(label ?? "")

  return (
    <div className="min-w-36 rounded-lg border border-border/70 bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
      <p className="font-medium">{heading}</p>
      <ul className="mt-1.5 space-y-1">
        {payload.map((item) => (
          <li
            key={item.dataKey ?? item.name}
            className="flex items-center justify-between gap-3"
          >
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              {item.name}
            </span>
            <span className="font-medium tabular-nums">
              {formatMetricValue(item.value ?? 0, format)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
