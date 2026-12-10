"use client"

import { ActivityFeedWidget } from "@/features/dashboard/components/activity-feed-widget"
import { AreaTrendWidget } from "@/features/dashboard/components/area-trend-widget"
import { BarComparisonWidget } from "@/features/dashboard/components/bar-comparison-widget"
import { DeadlineListWidget } from "@/features/dashboard/components/deadline-list-widget"
import { DonutDistributionWidget } from "@/features/dashboard/components/donut-distribution-widget"
import { LineTrendWidget } from "@/features/dashboard/components/line-trend-widget"
import { MetricOverviewWidget } from "@/features/dashboard/components/metric-overview-widget"
import { ProgressListWidget } from "@/features/dashboard/components/progress-list-widget"
import { QuickActionsWidget } from "@/features/dashboard/components/quick-actions-widget"
import { RecentRecordsWidget } from "@/features/dashboard/components/recent-records-widget"
import type { DashboardWidgetView } from "@/features/dashboard/types/dashboard.types"

export function DashboardWidget({ view }: { view: DashboardWidgetView }) {
  switch (view.kind) {
    case "metric":
      return <MetricOverviewWidget view={view} />
    case "line":
      return <LineTrendWidget view={view} />
    case "area":
      return <AreaTrendWidget view={view} />
    case "bar":
      return <BarComparisonWidget view={view} />
    case "donut":
      return <DonutDistributionWidget view={view} />
    case "activity":
      return <ActivityFeedWidget view={view} />
    case "table":
      return <RecentRecordsWidget view={view} />
    case "progress":
      return <ProgressListWidget view={view} />
    case "actions":
      return <QuickActionsWidget view={view} />
    case "deadline":
      return <DeadlineListWidget view={view} />
    default:
      return null
  }
}
