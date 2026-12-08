import { APPEARANCE_STORAGE_KEY, DEFAULT_APPEARANCE } from "@/lib/config/theme"
import type { AppearanceConfig } from "@/lib/types/theme"
import { applyAppearance } from "@/lib/utils/theme-apply"
import {
  cloneAppearance,
  loadAppearance,
  parseStoredAppearance,
} from "@/lib/utils/theme-storage"

let current: AppearanceConfig | null = null
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) {
    listener()
  }
}

function getSnapshot(): AppearanceConfig {
  if (!current) {
    current = loadAppearance()
  }

  return current
}

function getServerSnapshot(): AppearanceConfig {
  return DEFAULT_APPEARANCE
}

function onStorage(event: StorageEvent) {
  if (event.key !== APPEARANCE_STORAGE_KEY) {
    return
  }

  current = event.newValue
    ? (parseStoredAppearance(event.newValue) ??
      cloneAppearance(DEFAULT_APPEARANCE))
    : cloneAppearance(DEFAULT_APPEARANCE)

  syncSidebarDataset(current.sidebar.variant)
  applyAppearance(current)
  emit()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)

  if (typeof window !== "undefined" && listeners.size === 1) {
    window.addEventListener("storage", onStorage)
  }

  return () => {
    listeners.delete(listener)

    if (typeof window !== "undefined" && listeners.size === 0) {
      window.removeEventListener("storage", onStorage)
    }
  }
}

function setCurrentAppearance(next: AppearanceConfig) {
  current = next
  syncSidebarDataset(next.sidebar.variant)
  applyAppearance(next)
  emit()
}

function syncSidebarDataset(variant: AppearanceConfig["sidebar"]["variant"]) {
  if (typeof document !== "undefined") {
    document.documentElement.dataset.sidebar = variant
  }
}

export const appearanceStore = {
  getServerSnapshot,
  getSnapshot,
  setCurrentAppearance,
  subscribe,
}
