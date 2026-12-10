"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"

import { DashboardHeader } from "@/features/dashboard/components/dashboard-header"
import { DashboardSkeleton } from "@/features/dashboard/components/dashboard-skeleton"
import { DashboardStatePanel } from "@/features/dashboard/components/dashboard-state-panel"
import { DashboardWidgetGrid } from "@/features/dashboard/components/dashboard-widget-grid"
import { useDashboardData } from "@/features/dashboard/hooks/use-dashboard-data"
import { useDashboardPreferences } from "@/features/dashboard/hooks/use-dashboard-preferences"
import type { DashboardPreviewState } from "@/features/dashboard/types/dashboard.types"
import { parseDashboardPreviewState } from "@/features/dashboard/utils/query-state"

export function DashboardOverview() {
  const searchParams = useSearchParams()
  const queryState = parseDashboardPreviewState(searchParams.get("state"))
  const [previewState, setPreviewState] = React.useState<
    DashboardPreviewState | undefined
  >(queryState)

  React.useEffect(() => {
    // Keep QA state in sync when navigating between query URLs.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPreviewState(queryState)
  }, [queryState])

  const { presetId, range, preset, isReady, setPreset, setRange } =
    useDashboardPreferences()
  const { result, isLoading, error, retry } = useDashboardData({
    presetId,
    range,
    previewState,
    enabled: isReady,
  })

  if (!isReady) {
    return <DashboardSkeleton />
  }

  const period =
    result?.status === "ready"
      ? result.snapshot.period
      : result?.status === "empty"
        ? result.period
        : undefined

  function handleRetry() {
    setPreviewState(undefined)
    retry()
  }

  return (
    <div className="space-y-6">
      <DashboardHeader
        preset={preset}
        range={range}
        period={period}
        onPresetChange={setPreset}
        onRangeChange={setRange}
      />

      {isLoading ? (
        <DashboardSkeleton showHeader={false} />
      ) : result?.status === "error" ? (
        <DashboardStatePanel
          kind="error"
          preset={preset}
          range={range}
          error={error}
          onRetry={handleRetry}
        />
      ) : result?.status === "empty" ? (
        <DashboardStatePanel kind="empty" preset={preset} range={range} />
      ) : result?.status === "ready" ? (
        <DashboardWidgetGrid widgets={result.snapshot.widgets} />
      ) : (
        <DashboardSkeleton showHeader={false} />
      )}
    </div>
  )
}
