import Link from "next/link"
import { ConstructionIcon } from "lucide-react"

import { EmptyState } from "@/components/feedback/empty-state"
import { PageHeader } from "@/components/layout/page-header"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import type { NavigationItemId } from "@/composition/registries/navigation.registry"
import { getNavigationItemById } from "@/lib/utils/navigation"

const MODULE_PHASES: Record<NavigationItemId, number> = {
  dashboard: 6,
  users: 7,
  roles: 7,
  notifications: 7,
  settings: 7,
  analytics: 8,
  reports: 8,
  files: 8,
  billing: 8,
  "audit-logs": 8,
  support: 8,
}

export function ModulePlaceholder({
  moduleId,
}: {
  moduleId: NavigationItemId
}) {
  const item = getNavigationItemById(moduleId)
  const phase = MODULE_PHASES[moduleId]

  return (
    <div className="space-y-6">
      <PageHeader
        title={item.label}
        description={item.description}
        actions={
          <Badge
            variant="outline"
            className="h-6 rounded-md px-2 text-[11px] font-normal text-muted-foreground"
          >
            Phase {phase}
          </Badge>
        }
      />
      <EmptyState
        icon={ConstructionIcon}
        title={`This module arrives in Phase ${phase}.`}
        description={`The application shell is ready. ${item.label} content will be built in Phase ${phase}, with its data, states, and actions.`}
        action={
          <Link
            href="/dashboard"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Back to dashboard
          </Link>
        }
      />
    </div>
  )
}
