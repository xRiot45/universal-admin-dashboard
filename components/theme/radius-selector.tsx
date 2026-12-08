"use client"

import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { RADIUS_OPTIONS, RADIUS_VALUES } from "@/lib/config/theme"
import type { RadiusVariant } from "@/lib/types/theme"

interface RadiusSelectorProps {
  value: RadiusVariant
  onChange: (value: RadiusVariant) => void
  disabled?: boolean
}

export function RadiusSelector({
  value,
  onChange,
  disabled,
}: RadiusSelectorProps) {
  return (
    <fieldset className="grid gap-3">
      <legend className="text-sm font-medium">Corner radius</legend>
      <RadioGroup
        value={value}
        onValueChange={(next) => onChange(next as RadiusVariant)}
        disabled={disabled}
        className="grid gap-2 sm:grid-cols-2"
      >
        {RADIUS_OPTIONS.map((option) => (
          <Label
            key={option.value}
            htmlFor={`radius-${option.value}`}
            className="flex cursor-pointer items-center gap-3 rounded-md border border-border bg-card px-3 py-2.5 font-normal transition-colors hover:bg-muted/50 has-[[data-checked]]:border-primary has-[[data-checked]]:bg-primary/5"
          >
            <RadioGroupItem
              id={`radius-${option.value}`}
              value={option.value}
            />
            <span
              aria-hidden="true"
              className="size-7 shrink-0 border border-border bg-muted"
              style={{ borderRadius: RADIUS_VALUES[option.value] }}
            />
            <span className="grid gap-0.5">
              <span className="text-sm font-medium">{option.label}</span>
              <span className="text-xs text-muted-foreground">
                {option.description}
              </span>
            </span>
          </Label>
        ))}
      </RadioGroup>
    </fieldset>
  )
}
