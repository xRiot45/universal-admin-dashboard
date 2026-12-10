"use client"

import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"
import {
  DASHBOARD_PRESETS,
  type DashboardPresetId,
} from "@/composition/presets"

export function PresetSelector({
  value,
  onChange,
}: {
  value: DashboardPresetId
  onChange: (value: DashboardPresetId) => void
}) {
  const selected =
    DASHBOARD_PRESETS.find((preset) => preset.id === value) ??
    DASHBOARD_PRESETS[0]

  return (
    <div className="grid gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <Label htmlFor="dashboard-preset">Preset</Label>
        <span className="text-[10px] text-muted-foreground">Preview only</span>
      </div>
      <Select
        value={value}
        onValueChange={(next) => {
          if (typeof next === "string") {
            onChange(next as DashboardPresetId)
          }
        }}
      >
        <SelectTrigger id="dashboard-preset" className="h-11! w-full sm:w-56">
          <span className="truncate">{selected?.name ?? value}</span>
        </SelectTrigger>
        <SelectContent align="start">
          {DASHBOARD_PRESETS.map((preset) => (
            <SelectItem key={preset.id} value={preset.id}>
              {preset.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
