"use client"

import { DashboardWidget } from "@/features/dashboard/components/dashboard-widget"
import type { DashboardWidgetView } from "@/features/dashboard/types/dashboard.types"
import { cn } from "@/lib/utils"

const SIZE_CLASSES: Record<DashboardWidgetView["config"]["size"], string> = {
  small: "md:col-span-1 xl:col-span-3",
  medium: "md:col-span-1 xl:col-span-6",
  large: "md:col-span-2 xl:col-span-12",
}

export function DashboardWidgetGrid({
  widgets,
}: {
  widgets: DashboardWidgetView[]
}) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-12 xl:gap-5">
      {widgets.map((view) => (
        <div
          key={view.config.widgetId}
          className={cn("min-w-0", SIZE_CLASSES[view.config.size])}
        >
          <DashboardWidget view={view} />
        </div>
      ))}
    </div>
  )
}
