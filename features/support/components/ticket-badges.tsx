"use client"

import { Badge } from "@/components/ui/badge"
import {
  TICKET_CATEGORY_LABELS,
  TICKET_PRIORITY_META,
  TICKET_STATUS_META,
} from "@/features/support/config/support-meta"
import type {
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from "@/features/support/types/support.types"

export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  const meta = TICKET_STATUS_META[status]

  return (
    <Badge
      variant={meta.variant}
      className="h-5.5 rounded-md px-1.5 text-[10px] font-medium"
    >
      {meta.label}
    </Badge>
  )
}

export function TicketPriorityBadge({
  priority,
}: {
  priority: TicketPriority
}) {
  const meta = TICKET_PRIORITY_META[priority]

  return (
    <Badge
      variant={meta.variant}
      className="h-5.5 rounded-md px-1.5 text-[10px] font-normal"
    >
      {meta.label}
    </Badge>
  )
}

export function TicketCategoryBadge({
  category,
}: {
  category: TicketCategory
}) {
  return (
    <Badge
      variant="outline"
      className="h-5.5 rounded-md px-1.5 text-[10px] font-normal"
    >
      {TICKET_CATEGORY_LABELS[category]}
    </Badge>
  )
}
