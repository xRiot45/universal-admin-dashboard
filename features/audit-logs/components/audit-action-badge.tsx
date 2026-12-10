"use client"

import { Badge } from "@/components/ui/badge"
import { getAuditActionLabel } from "@/features/audit-logs/config/audit-actions"

export function AuditActionBadge({ action }: { action: string }) {
  return (
    <Badge
      variant="outline"
      className="h-5.5 max-w-56 rounded-md px-1.5 text-[10px] font-normal"
      title={action}
    >
      <span className="truncate">{getAuditActionLabel(action)}</span>
    </Badge>
  )
}
