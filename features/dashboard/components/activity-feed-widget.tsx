"use client"

import { ActivityFeed } from "@/components/data-display/activity-feed"
import { WidgetEmptyState } from "@/components/data-display/widget-empty-state"
import { DashboardWidgetFrame } from "@/features/dashboard/components/dashboard-widget-frame"
import type { DashboardWidgetView } from "@/features/dashboard/types/dashboard.types"

type ActivityView = Extract<DashboardWidgetView, { kind: "activity" }>

export function ActivityFeedWidget({ view }: { view: ActivityView }) {
  return (
    <DashboardWidgetFrame
      title={view.config.title}
      description={view.config.description}
      className="min-h-72"
    >
      {view.data.items.length === 0 ? (
        <WidgetEmptyState
          title="No recent activity"
          description="No activity was recorded in this range."
        />
      ) : (
        <ActivityFeed items={view.data.items} />
      )}
    </DashboardWidgetFrame>
  )
}
