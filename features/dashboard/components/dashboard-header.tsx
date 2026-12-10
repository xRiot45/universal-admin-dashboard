"use client"

import { Badge } from "@/components/ui/badge"
import type { DashboardPreset } from "@/composition/presets/preset.types"
import type {
  DashboardPeriod,
  DashboardRange,
} from "@/features/dashboard/types/dashboard.types"
import { formatDateLong } from "@/features/dashboard/utils/format"
import { DateRangeControl } from "@/features/dashboard/components/date-range-control"
import { PresetSelector } from "@/features/dashboard/components/preset-selector"

export function DashboardHeader({
  preset,
  range,
  period,
  onPresetChange,
  onRangeChange,
}: {
  preset: DashboardPreset
  range: DashboardRange
  period?: DashboardPeriod
  onPresetChange: (presetId: DashboardPreset["id"]) => void
  onRangeChange: (range: DashboardRange) => void
}) {
  return (
    <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-[22px] leading-tight font-semibold tracking-[-0.02em] text-foreground sm:text-2xl">
            Dashboard
          </h1>
          <Badge
            variant="outline"
            className="h-5 rounded-md px-1.5 text-[10px] font-normal text-muted-foreground"
          >
            Demo data
          </Badge>
        </div>
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
          {preset.name}. {preset.description}
        </p>
        {period ? (
          <p className="mt-2 text-[11px] text-muted-foreground">
            {formatDateLong(period.from)} to {formatDateLong(period.to)}
            <span className="mx-1.5">/</span>
            Compared with the previous {period.range} days
          </p>
        ) : null}
      </div>

      <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-start xl:justify-end">
        <PresetSelector value={preset.id} onChange={onPresetChange} />
        <DateRangeControl value={range} onChange={onRangeChange} />
      </div>
    </div>
  )
}
