"use client"

import { InboxIcon } from "lucide-react"

import { EmptyState } from "@/components/feedback/empty-state"
import { ErrorState } from "@/components/feedback/error-state"
import type { DashboardPreset } from "@/composition/presets/preset.types"
import type { DashboardRange } from "@/features/dashboard/types/dashboard.types"
import { getRangeLabel } from "@/features/dashboard/utils/date-range"

export function DashboardStatePanel({
  kind,
  preset,
  range,
  error,
  onRetry,
}: {
  kind: "empty" | "error"
  preset: DashboardPreset
  range: DashboardRange
  error?: string | null
  onRetry?: () => void
}) {
  if (kind === "error") {
    return (
      <ErrorState
        headingLevel="h2"
        title="Dashboard unavailable"
        description={
          error ??
          "Dashboard data could not be loaded. Try again to fetch the demo data."
        }
        onRetry={onRetry}
      />
    )
  }

  return (
    <EmptyState
      icon={InboxIcon}
      title="No dashboard data"
      description={`There is no data for ${preset.name} for the ${getRangeLabel(range).toLowerCase()}. Change the date range or choose another preset.`}
    />
  )
}
