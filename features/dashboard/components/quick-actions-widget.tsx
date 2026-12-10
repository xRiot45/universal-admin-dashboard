"use client"

import * as React from "react"
import Link from "next/link"

import { NavIcon } from "@/components/navigation/nav-icon"
import { WidgetEmptyState } from "@/components/data-display/widget-empty-state"
import { getModuleById } from "@/composition/registries/module.registry"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { hasAllPermissions } from "@/features/auth/utils/permissions"
import { DashboardWidgetFrame } from "@/features/dashboard/components/dashboard-widget-frame"
import type { DashboardWidgetView } from "@/features/dashboard/types/dashboard.types"
import { cn } from "@/lib/utils"

type ActionsView = Extract<DashboardWidgetView, { kind: "actions" }>

export function QuickActionsWidget({ view }: { view: ActionsView }) {
  const { user } = useAuth()
  const actions = React.useMemo(
    () =>
      view.data.moduleIds
        .map((moduleId) => getModuleById(moduleId))
        .filter((module) => Boolean(module))
        .filter((module) => module!.enabled)
        .filter((module) =>
          hasAllPermissions(user, module!.requiredPermissions)
        ),
    [user, view.data.moduleIds]
  )

  return (
    <DashboardWidgetFrame
      title={view.config.title}
      description={view.config.description}
      className="min-h-72"
    >
      {actions.length === 0 ? (
        <WidgetEmptyState
          title="No quick actions"
          description="Your role does not have access to the configured shortcuts."
        />
      ) : (
        <div className="grid flex-1 content-center gap-2 px-4 pb-4 sm:grid-cols-2 sm:px-5 sm:pb-5">
          {actions.map((module) => (
            <Link
              key={module!.id}
              href={module!.route}
              className={cn(
                "group flex min-h-16 items-start gap-3 rounded-lg border border-border/70 bg-background px-3 py-2.5",
                "transition-[background-color,border-color,transform] duration-150 ease-[var(--ease-out)]",
                "outline-none hover:border-border hover:bg-muted/45 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 active:translate-y-px"
              )}
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground group-hover:text-foreground">
                <NavIcon name={module!.icon} />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-medium">
                  {module!.label}
                </span>
                <span className="mt-0.5 block text-[10px] leading-4 text-muted-foreground">
                  {module!.description}
                </span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </DashboardWidgetFrame>
  )
}
