"use client"

import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { DENSITY_OPTIONS, DENSITY_VALUES } from "@/lib/config/theme"
import type { Density } from "@/lib/types/theme"

interface DensitySelectorProps {
  value: Density
  onChange: (value: Density) => void
  disabled?: boolean
}

export function DensitySelector({
  value,
  onChange,
  disabled,
}: DensitySelectorProps) {
  return (
    <fieldset className="grid gap-3">
      <legend className="text-sm font-medium">Density</legend>
      <RadioGroup
        value={value}
        onValueChange={(next) => onChange(next as Density)}
        disabled={disabled}
        className="grid gap-2"
      >
        {DENSITY_OPTIONS.map((option) => (
          <Label
            key={option.value}
            htmlFor={`density-${option.value}`}
            className="flex cursor-pointer items-center gap-3 rounded-md border border-border bg-card px-3 py-2.5 font-normal transition-colors hover:bg-muted/50 has-[[data-checked]]:border-primary has-[[data-checked]]:bg-primary/5"
          >
            <RadioGroupItem
              id={`density-${option.value}`}
              value={option.value}
            />
            <span
              aria-hidden="true"
              className="w-8 shrink-0 rounded-sm border border-border bg-muted"
              style={{
                height: DENSITY_VALUES[option.value].controlHeight,
              }}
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
