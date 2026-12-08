"use client"

import * as React from "react"

import { DEFAULT_APPEARANCE } from "@/lib/config/theme"
import type { AppearanceConfig } from "@/lib/types/theme"
import { applyAppearance } from "@/lib/utils/theme-apply"
import { validateCustomAccent } from "@/lib/utils/color"
import { cloneAppearance, saveAppearance } from "@/lib/utils/theme-storage"
import { appearanceStore } from "@/lib/utils/theme-store"

export type AppearanceApplyResult = { ok: true } | { ok: false; error: string }

export interface AppearanceContextValue {
  config: AppearanceConfig
  draft: AppearanceConfig
  isDirty: boolean
  setDraft: (patch: Partial<AppearanceConfig>) => void
  updateAppearance: (patch: Partial<AppearanceConfig>) => AppearanceApplyResult
  apply: () => AppearanceApplyResult
  cancel: () => void
  reset: () => void
}

const AppearanceContext = React.createContext<AppearanceContextValue | null>(
  null
)

export function mergeAppearanceConfig(
  current: AppearanceConfig,
  patch: Partial<AppearanceConfig>
): AppearanceConfig {
  return {
    ...current,
    ...patch,
    sidebar: patch.sidebar
      ? { ...current.sidebar, ...patch.sidebar }
      : current.sidebar,
    typography: patch.typography
      ? { ...current.typography, ...patch.typography }
      : current.typography,
  }
}

function syncSidebarDataset(variant: AppearanceConfig["sidebar"]["variant"]) {
  if (typeof document !== "undefined") {
    document.documentElement.dataset.sidebar = variant
  }
}

export function AppearanceProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const config = React.useSyncExternalStore(
    appearanceStore.subscribe,
    appearanceStore.getSnapshot,
    appearanceStore.getServerSnapshot
  )
  const [draftOverride, setDraftOverride] =
    React.useState<AppearanceConfig | null>(null)
  const draft = draftOverride ?? config

  React.useEffect(() => {
    applyAppearance(config)
  }, [config])

  const setDraft = React.useCallback(
    (patch: Partial<AppearanceConfig>) => {
      const next = mergeAppearanceConfig(draftOverride ?? config, patch)

      setDraftOverride(next)
      syncSidebarDataset(next.sidebar.variant)
      applyAppearance(next)
    },
    [config, draftOverride]
  )

  const updateAppearance = React.useCallback(
    (patch: Partial<AppearanceConfig>): AppearanceApplyResult => {
      const next = mergeAppearanceConfig(config, patch)

      if (next.accentColor) {
        const validation = validateCustomAccent(next.accentColor)

        if (!validation.valid) {
          return {
            ok: false,
            error: validation.errors.join(" "),
          }
        }
      }

      if (!saveAppearance(next)) {
        return {
          ok: false,
          error: "This browser could not save the layout preference.",
        }
      }

      setDraftOverride(null)
      syncSidebarDataset(next.sidebar.variant)
      appearanceStore.setCurrentAppearance(next)

      return { ok: true }
    },
    [config]
  )

  const apply = React.useCallback((): AppearanceApplyResult => {
    const next = draftOverride ?? config

    if (next.accentColor) {
      const validation = validateCustomAccent(next.accentColor)

      if (!validation.valid) {
        return {
          ok: false,
          error: validation.errors.join(" "),
        }
      }
    }

    if (!saveAppearance(next)) {
      return {
        ok: false,
        error: "This browser could not save the theme preference.",
      }
    }

    appearanceStore.setCurrentAppearance(next)
    setDraftOverride(null)
    syncSidebarDataset(next.sidebar.variant)

    return { ok: true }
  }, [config, draftOverride])

  const cancel = React.useCallback(() => {
    setDraftOverride(null)
    syncSidebarDataset(config.sidebar.variant)
    applyAppearance(config)
  }, [config])

  const reset = React.useCallback(() => {
    const next = cloneAppearance(DEFAULT_APPEARANCE)

    saveAppearance(next)
    appearanceStore.setCurrentAppearance(next)
    setDraftOverride(null)
    syncSidebarDataset(next.sidebar.variant)
    applyAppearance(next)
  }, [])

  const value = React.useMemo<AppearanceContextValue>(
    () => ({
      config,
      draft,
      isDirty: draftOverride !== null,
      setDraft,
      updateAppearance,
      apply,
      cancel,
      reset,
    }),
    [
      apply,
      cancel,
      config,
      draft,
      draftOverride,
      reset,
      setDraft,
      updateAppearance,
    ]
  )

  return (
    <AppearanceContext.Provider value={value}>
      {children}
    </AppearanceContext.Provider>
  )
}

export function useAppearance(): AppearanceContextValue {
  const context = React.useContext(AppearanceContext)

  if (!context) {
    throw new Error("useAppearance must be used inside AppearanceProvider.")
  }

  return context
}
