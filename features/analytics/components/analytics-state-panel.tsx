"use client"

import { ChartNoAxesCombinedIcon } from "lucide-react"

import { EmptyState } from "@/components/feedback/empty-state"
import { ErrorState } from "@/components/feedback/error-state"

export function AnalyticsStatePanel({
  kind,
  message,
  onRetry,
}: {
  kind: "empty" | "error"
  message?: string
  onRetry?: () => void
}) {
  if (kind === "error") {
    return (
      <ErrorState
        title="Analytics could not load"
        description={message ?? "The analytics read model did not return data."}
        onRetry={onRetry}
        headingLevel="h2"
      />
    )
  }

  return (
    <EmptyState
      icon={ChartNoAxesCombinedIcon}
      title="No analytics data"
      description="This preset has no data for the selected range. Try another range or preset."
    />
  )
}
