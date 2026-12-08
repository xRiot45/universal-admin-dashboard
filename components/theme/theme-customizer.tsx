"use client"

import * as React from "react"
import { AlertCircleIcon, CheckCircle2Icon, InfoIcon } from "lucide-react"

import { AccentColorPicker } from "@/components/theme/accent-color-picker"
import { DensitySelector } from "@/components/theme/density-selector"
import { PresetSelector } from "@/components/theme/preset-selector"
import { RadiusSelector } from "@/components/theme/radius-selector"
import { ThemeSwitcher } from "@/components/theme/theme-switcher"
import { useAppearance } from "@/components/theme/appearance-provider"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { DEFAULT_APPEARANCE } from "@/lib/config/theme"
import type { ThemePresetId } from "@/lib/types/theme"
import { validateCustomAccent } from "@/lib/utils/color"
import { cn } from "@/lib/utils"

interface ThemeCustomizerProps {
  className?: string
}

type Status = {
  tone: "success" | "error" | "info"
  message: string
}

export function ThemeCustomizer({ className }: ThemeCustomizerProps) {
  const { config, draft, isDirty, setDraft, apply, cancel, reset } =
    useAppearance()
  const [status, setStatus] = React.useState<Status | null>(null)

  const accentError = React.useMemo(() => {
    if (!draft.accentColor) {
      return undefined
    }

    const validation = validateCustomAccent(draft.accentColor)

    return validation.valid ? undefined : validation.errors.join(" ")
  }, [draft.accentColor])

  const isDefault =
    JSON.stringify(config) === JSON.stringify(DEFAULT_APPEARANCE)

  function handlePresetChange(preset: ThemePresetId) {
    setDraft({ preset, accentColor: null })
    setStatus(null)
  }

  function handleApply() {
    const result = apply()

    setStatus(
      result.ok
        ? { tone: "success", message: "Theme applied and saved." }
        : { tone: "error", message: result.error }
    )
  }

  function handleCancel() {
    cancel()
    setStatus({ tone: "info", message: "Draft discarded." })
  }

  function handleReset() {
    reset()
    setStatus({ tone: "info", message: "Theme reset to defaults." })
  }

  const StatusIcon =
    status?.tone === "error"
      ? AlertCircleIcon
      : status?.tone === "success"
        ? CheckCircle2Icon
        : InfoIcon

  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardHeader className="border-b">
        <CardTitle>Appearance</CardTitle>
        <CardDescription>
          Tune the system. Changes preview on this page before you save them.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div className="grid gap-2">
          <span className="text-sm font-medium">Theme mode</span>
          <ThemeSwitcher variant="segmented" />
        </div>
        <Separator />
        <PresetSelector value={draft.preset} onChange={handlePresetChange} />
        <Separator />
        <AccentColorPicker
          value={draft.accentColor}
          onChange={(accentColor) => {
            setDraft({ accentColor })
            setStatus(null)
          }}
          error={accentError}
        />
        <Separator />
        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <RadiusSelector
            value={draft.radius}
            onChange={(radius) => {
              setDraft({ radius })
              setStatus(null)
            }}
          />
          <DensitySelector
            value={draft.density}
            onChange={(density) => {
              setDraft({ density })
              setStatus(null)
            }}
          />
        </div>
        <div
          role="status"
          aria-live="polite"
          className={cn(
            "flex min-h-8 items-center gap-2 text-xs",
            status?.tone === "error" && "text-destructive",
            status?.tone === "success" && "text-success",
            status?.tone === "info" && "text-muted-foreground",
            !status && "text-muted-foreground"
          )}
        >
          {status ? (
            <>
              <StatusIcon aria-hidden="true" className="size-3.5" />
              <span>{status.message}</span>
            </>
          ) : (
            <span>
              {isDirty ? "Previewing unsaved changes." : "No unsaved changes."}
            </span>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-3 border-t bg-muted/20 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          Presets set the base accent. A custom HEX overrides it.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleReset}
            disabled={isDefault}
          >
            Reset
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCancel}
            disabled={!isDirty}
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleApply}
            disabled={!isDirty || Boolean(accentError)}
          >
            Apply theme
          </Button>
        </div>
      </CardFooter>
    </Card>
  )
}
