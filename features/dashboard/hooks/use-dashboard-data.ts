"use client"

import * as React from "react"

import { createDashboardService } from "@/composition/dashboard"
import type {
  DashboardPreviewState,
  DashboardQuery,
  DashboardResult,
  DashboardRange,
} from "@/features/dashboard/types/dashboard.types"

export function useDashboardData({
  presetId,
  range,
  previewState,
  enabled = true,
}: {
  presetId: DashboardQuery["presetId"]
  range: DashboardRange
  previewState?: DashboardPreviewState
  enabled?: boolean
}) {
  const [service] = React.useState(() => createDashboardService())
  const [result, setResult] = React.useState<DashboardResult | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [retryNonce, setRetryNonce] = React.useState(0)

  React.useEffect(() => {
    if (!enabled) {
      return
    }

    let cancelled = false

    // Loading is derived from the async read model request.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoading(true)
    setError(null)

    service
      .getDashboard({ presetId, range, previewState })
      .then((nextResult) => {
        if (cancelled) {
          return
        }

        setResult(nextResult)
        setError(nextResult.status === "error" ? nextResult.message : null)
        setIsLoading(false)
      })
      .catch(() => {
        if (cancelled) {
          return
        }

        setResult({
          status: "error",
          message: "Dashboard data could not be loaded.",
          retryable: true,
        })
        setError("Dashboard data could not be loaded.")
        setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [enabled, presetId, previewState, range, retryNonce, service])

  const retry = React.useCallback(() => {
    setRetryNonce((value) => value + 1)
  }, [])

  return {
    result,
    isLoading,
    error,
    retry,
  }
}
