import { DASHBOARD_PRESETS } from "@/composition/presets"
import type { DashboardPresetId } from "@/composition/presets"

export const ANALYTICS_PRESET_STORAGE_KEY = "uad-analytics-preset-v1"

export function loadAnalyticsPreset(): DashboardPresetId {
  const fallback = DASHBOARD_PRESETS[0]!.id

  if (typeof window === "undefined") {
    return fallback
  }

  try {
    const stored = window.localStorage.getItem(ANALYTICS_PRESET_STORAGE_KEY)

    return DASHBOARD_PRESETS.some((preset) => preset.id === stored)
      ? (stored as DashboardPresetId)
      : fallback
  } catch {
    return fallback
  }
}

export function saveAnalyticsPreset(presetId: DashboardPresetId): void {
  if (typeof window === "undefined") {
    return
  }

  try {
    window.localStorage.setItem(ANALYTICS_PRESET_STORAGE_KEY, presetId)
  } catch {
    // A blocked storage write keeps the in-memory preset for this session.
  }
}
