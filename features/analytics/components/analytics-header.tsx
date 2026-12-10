"use client"

import { DASHBOARD_PRESETS } from "@/composition/presets"
import type { DashboardPresetId } from "@/composition/presets"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"
import { DASHBOARD_RANGES } from "@/features/dashboard"
import type { DashboardRange } from "@/features/dashboard"

interface AnalyticsHeaderProps {
  presetId: DashboardPresetId
  range: DashboardRange
  comparisonLabel?: string
  onPresetChange: (presetId: DashboardPresetId) => void
  onRangeChange: (range: DashboardRange) => void
}

export function AnalyticsHeader({
  presetId,
  range,
  comparisonLabel,
  onPresetChange,
  onRangeChange,
}: AnalyticsHeaderProps) {
  const preset =
    DASHBOARD_PRESETS.find((item) => item.id === presetId) ??
    DASHBOARD_PRESETS[0]!

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
      <div className="flex flex-col gap-2">
        <span className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
          Analytics preset
        </span>
        <Select
          value={presetId}
          onValueChange={(value) => {
            if (typeof value === "string") {
              onPresetChange(value as DashboardPresetId)
            }
          }}
        >
          <SelectTrigger
            aria-label="Analytics preset"
            className="h-11 w-full sm:w-64"
          >
            <span className="truncate font-medium">{preset.name}</span>
          </SelectTrigger>
          <SelectContent align="start">
            {DASHBOARD_PRESETS.map((item) => (
              <SelectItem key={item.id} value={item.id}>
                {item.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="max-w-xl text-xs leading-5 text-muted-foreground">
          {preset.description}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
          Date range
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Analytics date range"
            className="flex items-center gap-1 rounded-lg border border-border/70 bg-muted/30 p-1"
          >
            {DASHBOARD_RANGES.map((item) => (
              <Button
                key={item}
                type="button"
                size="sm"
                variant={range === item ? "default" : "ghost"}
                aria-pressed={range === item}
                className="h-11 px-3 sm:h-9"
                onClick={() => onRangeChange(item)}
              >
                {item}D
              </Button>
            ))}
          </div>
          {comparisonLabel ? (
            <span className="text-[10px] text-muted-foreground">
              {comparisonLabel}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  )
}
