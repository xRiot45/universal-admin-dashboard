"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { THEME_PRESET_OPTIONS } from "@/lib/config/theme"
import type { ThemePresetId } from "@/lib/types/theme"

interface PresetSelectorProps {
  value: ThemePresetId
  onChange: (value: ThemePresetId) => void
  disabled?: boolean
}

export function PresetSelector({
  value,
  onChange,
  disabled,
}: PresetSelectorProps) {
  return (
    <div className="grid gap-2">
      <Label htmlFor="theme-preset">Theme preset</Label>
      <Select
        value={value}
        onValueChange={(next) => {
          if (typeof next === "string") {
            onChange(next as ThemePresetId)
          }
        }}
        disabled={disabled}
      >
        <SelectTrigger id="theme-preset" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="start">
          {THEME_PRESET_OPTIONS.map((option) => (
            <SelectItem key={option.id} value={option.id}>
              <span
                aria-hidden="true"
                className="size-2.5 rounded-full border border-black/10"
                style={{ backgroundColor: option.accentPreview }}
              />
              <span>{option.label}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="text-xs text-muted-foreground">
        Preset sets the base accent. A custom accent can override it.
      </p>
    </div>
  )
}
