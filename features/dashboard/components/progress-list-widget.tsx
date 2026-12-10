"use client"

import { ProgressList } from "@/components/data-display/progress-list"
import { WidgetEmptyState } from "@/components/data-display/widget-empty-state"
import { DashboardWidgetFrame } from "@/features/dashboard/components/dashboard-widget-frame"
import type { DashboardWidgetView } from "@/features/dashboard/types/dashboard.types"

type ProgressView = Extract<DashboardWidgetView, { kind: "progress" }>

export function ProgressListWidget({ view }: { view: ProgressView }) {
  return (
    <DashboardWidgetFrame
      title={view.config.title}
      description={view.config.description}
      className="min-h-72"
    >
      {view.data.items.length === 0 ? (
        <WidgetEmptyState
          title="No progress data"
          description="Progress items are not available for this preset."
        />
      ) : (
        <ProgressList items={view.data.items} />
      )}
    </DashboardWidgetFrame>
  )
}
