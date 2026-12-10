"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"

import { useServices } from "@/composition/use-services"
import { DASHBOARD_PRESETS } from "@/composition/presets"
import type { DashboardPresetId } from "@/composition/presets"
import type { DashboardRange } from "@/features/dashboard"
import type { AnalyticsResult } from "../types/analytics.types"
import { parseAnalyticsPreviewState } from "../utils/analytics-preview-state"
import {
  loadAnalyticsPreset,
  saveAnalyticsPreset,
} from "../utils/analytics-storage"

export function useAnalytics() {
  const services = useServices()
  const searchParams = useSearchParams()
  const previewState = parseAnalyticsPreviewState(searchParams.get("state"))
  const [presetId, setPresetId] = React.useState<DashboardPresetId>(
    DASHBOARD_PRESETS[0]!.id
  )
  const [range, setRange] = React.useState<DashboardRange>(30)
  const [isReady, setIsReady] = React.useState(false)
  const [result, setResult] = React.useState<AnalyticsResult | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [refreshToken, setRefreshToken] = React.useState(0)

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPresetId(loadAnalyticsPreset())
    setIsReady(true)
  }, [])

  React.useEffect(() => {
    let active = true

    if (!isReady) {
      return () => {
        active = false
      }
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoading(true)

    services.analytics
      .getSnapshot({ presetId, range, previewState })
      .then((response) => {
        if (active) {
          setResult(response)
        }
      })
      .catch(() => {
        if (active) {
          setResult({
            status: "error",
            message: "Analytics data could not be loaded.",
            retryable: true,
          })
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [services, presetId, range, previewState, isReady, refreshToken])

  const setPreset = React.useCallback((next: DashboardPresetId) => {
    saveAnalyticsPreset(next)
    setPresetId(next)
  }, [])

  const retry = React.useCallback(() => {
    setRefreshToken((token) => token + 1)
  }, [])

  return {
    presetId,
    range,
    isReady,
    result,
    isLoading,
    setPreset,
    setRange,
    retry,
  }
}
