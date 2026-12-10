"use client"

import type { DashboardRange } from "@/features/dashboard/types/dashboard.types"
import { DASHBOARD_RANGES } from "@/features/dashboard/types/dashboard.types"
import { getRangeLabel } from "@/features/dashboard/utils/date-range"
import { cn } from "@/lib/utils"

const RANGE_LABELS: Record<DashboardRange, string> = {
  7: "7D",
  14: "14D",
  30: "30D",
  90: "90D",
}

export function DateRangeControl({
  value,
  onChange,
}: {
  value: DashboardRange
  onChange: (value: DashboardRange) => void
}) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium">Date range</p>
      <div
        role="group"
        aria-label="Date range"
        className="grid grid-cols-4 gap-1 rounded-lg border border-border/70 bg-muted/30 p-1"
      >
        {DASHBOARD_RANGES.map((range) => (
          <button
            key={range}
            type="button"
            aria-pressed={value === range}
            aria-label={getRangeLabel(range)}
            onClick={() => onChange(range)}
            className={cn(
              "h-11 min-w-14 rounded-md px-2 text-xs font-medium tabular-nums transition-[background-color,color,box-shadow,transform] duration-150 ease-[var(--ease-out)] outline-none focus-visible:ring-2 focus-visible:ring-ring/60 active:translate-y-px",
              value === range
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:bg-background/60 hover:text-foreground"
            )}
          >
            {RANGE_LABELS[range]}
          </button>
        ))}
      </div>
    </div>
  )
}
