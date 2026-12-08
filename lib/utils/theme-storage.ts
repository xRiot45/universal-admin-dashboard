import {
  APPEARANCE_STORAGE_KEY,
  APPEARANCE_STORAGE_VERSION,
  DEFAULT_APPEARANCE,
  isDensity,
  isRadiusVariant,
  isSidebarVariant,
  isSurfaceVariant,
  isThemePresetId,
} from "@/lib/config/theme"
import type { AppearanceConfig } from "@/lib/types/theme"
import { normalizeHex } from "@/lib/utils/color"

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export interface StoredAppearance {
  version: 1
  config: AppearanceConfig
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

export function cloneAppearance(config: AppearanceConfig): AppearanceConfig {
  return {
    ...config,
    sidebar: { ...config.sidebar },
    typography: { ...config.typography },
  }
}

export function isAppearanceConfig(value: unknown): value is AppearanceConfig {
  if (!isRecord(value)) {
    return false
  }

  const sidebar = value.sidebar
  const typography = value.typography

  return (
    isThemePresetId(value.preset) &&
    (value.accentColor === null ||
      (typeof value.accentColor === "string" &&
        normalizeHex(value.accentColor) !== null)) &&
    isRadiusVariant(value.radius) &&
    isDensity(value.density) &&
    isRecord(sidebar) &&
    isSidebarVariant(sidebar.variant) &&
    isRecord(typography) &&
    typeof typography.fontFamily === "string" &&
    isSurfaceVariant(value.surface) &&
    typeof value.chartPalette === "string"
  )
}

export function serializeAppearance(config: AppearanceConfig): string {
  const stored: StoredAppearance = {
    version: APPEARANCE_STORAGE_VERSION,
    config,
  }

  return JSON.stringify(stored)
}

export function parseStoredAppearance(
  raw: string | null
): AppearanceConfig | null {
  if (!raw) {
    return null
  }

  try {
    const parsed: unknown = JSON.parse(raw)

    if (
      !isRecord(parsed) ||
      parsed.version !== APPEARANCE_STORAGE_VERSION ||
      !isAppearanceConfig(parsed.config)
    ) {
      return null
    }

    return parsed.config
  } catch {
    return null
  }
}

function getDefaultStorage(): StorageLike | null {
  if (typeof window === "undefined") {
    return null
  }

  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function loadAppearance(storage?: StorageLike): AppearanceConfig {
  const target = storage ?? getDefaultStorage()

  if (!target) {
    return cloneAppearance(DEFAULT_APPEARANCE)
  }

  try {
    return (
      parseStoredAppearance(target.getItem(APPEARANCE_STORAGE_KEY)) ??
      cloneAppearance(DEFAULT_APPEARANCE)
    )
  } catch {
    return cloneAppearance(DEFAULT_APPEARANCE)
  }
}

export function saveAppearance(
  config: AppearanceConfig,
  storage?: StorageLike
): boolean {
  const target = storage ?? getDefaultStorage()

  if (!target) {
    return false
  }

  try {
    target.setItem(APPEARANCE_STORAGE_KEY, serializeAppearance(config))
    return true
  } catch {
    return false
  }
}

export function clearAppearance(storage?: StorageLike): boolean {
  const target = storage ?? getDefaultStorage()

  if (!target) {
    return false
  }

  try {
    target.removeItem(APPEARANCE_STORAGE_KEY)
    return true
  } catch {
    return false
  }
}
