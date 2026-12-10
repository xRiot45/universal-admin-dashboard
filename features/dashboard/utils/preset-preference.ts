import { z } from "zod"

import type { DashboardPresetId } from "@/composition/presets"
import type { StorageLike } from "@/infrastructure/mock/persistence/persistence.types"

export const DASHBOARD_PRESET_STORAGE_KEY = "uad-dashboard-preset-v1"

const DASHBOARD_PRESET_IDS = [
  "general-business",
  "saas",
  "ecommerce",
  "finance",
  "project-management",
  "crm",
] as const

const presetIdSchema = z.enum(DASHBOARD_PRESET_IDS)

function getStorage(storage?: StorageLike): StorageLike | null {
  if (storage) {
    return storage
  }

  if (typeof window === "undefined") {
    return null
  }

  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function readStoredDashboardPreset(
  storage?: StorageLike
): DashboardPresetId | null {
  const target = getStorage(storage)

  if (!target) {
    return null
  }

  try {
    const raw = target.getItem(DASHBOARD_PRESET_STORAGE_KEY)

    if (!raw) {
      return null
    }

    const parsed = presetIdSchema.safeParse(raw)

    if (!parsed.success) {
      target.removeItem(DASHBOARD_PRESET_STORAGE_KEY)
      return null
    }

    return parsed.data
  } catch {
    return null
  }
}

export function writeStoredDashboardPreset(
  presetId: DashboardPresetId,
  storage?: StorageLike
): void {
  const target = getStorage(storage)

  if (!target) {
    return
  }

  try {
    target.setItem(DASHBOARD_PRESET_STORAGE_KEY, presetId)
  } catch {
    // Preset preview is non-critical; keep the in-memory selection.
  }
}

export function clearStoredDashboardPreset(storage?: StorageLike): void {
  const target = getStorage(storage)

  if (!target) {
    return
  }

  try {
    target.removeItem(DASHBOARD_PRESET_STORAGE_KEY)
  } catch {
    // A blocked storage remove must not block the dashboard.
  }
}
