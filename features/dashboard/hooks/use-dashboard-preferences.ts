"use client"

import * as React from "react"

import { APP_CONFIG } from "@/composition/app.config"
import {
  getDashboardPreset,
  type DashboardPreset,
  type DashboardPresetId,
} from "@/composition/presets"
import type { DashboardRange } from "@/features/dashboard/types/dashboard.types"
import {
  readStoredDashboardPreset,
  writeStoredDashboardPreset,
} from "@/features/dashboard/utils/preset-preference"

function resolvePreset(presetId: DashboardPresetId): DashboardPreset {
  return (
    getDashboardPreset(presetId) ??
    getDashboardPreset(APP_CONFIG.dashboardPreset)!
  )
}

export function useDashboardPreferences() {
  const initialPreset = resolvePreset(APP_CONFIG.dashboardPreset)
  const [presetId, setPresetId] = React.useState<DashboardPresetId>(
    APP_CONFIG.dashboardPreset
  )
  const [range, setRangeState] = React.useState<DashboardRange>(
    initialPreset.defaultRange
  )
  const [isReady, setIsReady] = React.useState(false)

  React.useEffect(() => {
    const stored = readStoredDashboardPreset()
    const nextPresetId = stored ?? APP_CONFIG.dashboardPreset
    const nextPreset = resolvePreset(nextPresetId)

    // Preference loading runs after mount because localStorage is browser-only.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPresetId(nextPresetId)
    setRangeState(nextPreset.defaultRange)
    setIsReady(true)
  }, [])

  const preset = resolvePreset(presetId)

  const setPreset = React.useCallback((nextPresetId: DashboardPresetId) => {
    const nextPreset = resolvePreset(nextPresetId)
    setPresetId(nextPresetId)
    setRangeState(nextPreset.defaultRange)
    writeStoredDashboardPreset(nextPresetId)
  }, [])

  const setRange = React.useCallback((nextRange: DashboardRange) => {
    setRangeState(nextRange)
  }, [])

  return {
    presetId,
    range,
    preset,
    isReady,
    setPreset,
    setRange,
  }
}
