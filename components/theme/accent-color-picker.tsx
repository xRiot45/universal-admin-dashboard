"use client"

import { RotateCcwIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { normalizeHex } from "@/lib/utils/color"

interface AccentColorPickerProps {
  value: string | null
  onChange: (value: string | null) => void
  error?: string
  disabled?: boolean
}

export function AccentColorPicker({
  value,
  onChange,
  error,
  disabled,
}: AccentColorPickerProps) {
  const normalized = value ? normalizeHex(value) : null
  const errorId = error ? "theme-accent-error" : undefined

  return (
    <div className="grid gap-2">
      <Label htmlFor="theme-accent">Custom accent</Label>
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="size-9 shrink-0 rounded-md border border-border bg-muted"
          style={normalized ? { backgroundColor: normalized } : undefined}
        />
        <Input
          id="theme-accent"
          value={value ?? ""}
          onChange={(event) => {
            const next = event.target.value.trim()
            onChange(next.length === 0 ? null : next)
          }}
          placeholder="#2563eb"
          autoComplete="off"
          spellCheck={false}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId}
        />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onChange(null)}
          disabled={disabled || !value}
        >
          <RotateCcwIcon aria-hidden="true" className="size-3.5" />
          Use preset
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Use a 6-digit HEX value. Leave empty to inherit the preset accent.
      </p>
      {error ? (
        <p id={errorId} role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}
