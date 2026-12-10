"use client"

import { CheckCircle2Icon, CircleAlertIcon, Clock3Icon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { WidgetEmptyState } from "@/components/data-display/widget-empty-state"
import { DashboardWidgetFrame } from "@/features/dashboard/components/dashboard-widget-frame"
import type { DashboardWidgetView } from "@/features/dashboard/types/dashboard.types"
import { formatDateShort } from "@/features/dashboard/utils/format"

type DeadlineView = Extract<DashboardWidgetView, { kind: "deadline" }>

const STATUS_META = {
  "on-track": {
    label: "On track",
    variant: "success" as const,
    icon: CheckCircle2Icon,
  },
  "at-risk": {
    label: "At risk",
    variant: "warning" as const,
    icon: Clock3Icon,
  },
  overdue: {
    label: "Overdue",
    variant: "destructive" as const,
    icon: CircleAlertIcon,
  },
}

export function DeadlineListWidget({ view }: { view: DeadlineView }) {
  return (
    <DashboardWidgetFrame
      title={view.config.title}
      description={view.config.description}
      className="min-h-72"
    >
      {view.data.items.length === 0 ? (
        <WidgetEmptyState
          title="No upcoming deadlines"
          description="Nothing is due in the current planning window."
        />
      ) : (
        <ul className="divide-y divide-border/60">
          {view.data.items.map((item) => {
            const meta = STATUS_META[item.status]
            const Icon = meta.icon

            return (
              <li
                key={item.id}
                className="flex items-start justify-between gap-3 px-4 py-3 first:pt-1 last:pb-1 sm:px-5"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium">{item.title}</p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">
                    {item.context}
                  </p>
                  <p className="mt-1.5 flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Icon aria-hidden="true" className="size-3" />
                    {formatDateShort(item.dueDate)}
                  </p>
                </div>
                <Badge variant={meta.variant} className="shrink-0">
                  {meta.label}
                </Badge>
              </li>
            )
          })}
        </ul>
      )}
    </DashboardWidgetFrame>
  )
}
