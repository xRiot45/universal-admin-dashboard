"use client"

import { RecordList } from "@/components/data-display/record-list"
import { WidgetEmptyState } from "@/components/data-display/widget-empty-state"
import { DashboardWidgetFrame } from "@/features/dashboard/components/dashboard-widget-frame"
import type { DashboardWidgetView } from "@/features/dashboard/types/dashboard.types"

type TableView = Extract<DashboardWidgetView, { kind: "table" }>

export function RecentRecordsWidget({ view }: { view: TableView }) {
  return (
    <DashboardWidgetFrame
      title={view.config.title}
      description={view.config.description}
      className="min-h-72"
    >
      {view.data.rows.length === 0 ? (
        <WidgetEmptyState
          title="No recent records"
          description="No records were updated in this range."
        />
      ) : (
        <RecordList
          columns={view.data.columns}
          rows={view.data.rows}
          caption={view.config.title}
        />
      )}
    </DashboardWidgetFrame>
  )
}
