import type {
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from "../types/support.types"

export const TICKET_STATUS_META: Record<
  TicketStatus,
  {
    label: string
    variant: "info" | "warning" | "secondary" | "success" | "outline"
  }
> = {
  open: { label: "Open", variant: "info" },
  in_progress: { label: "In progress", variant: "warning" },
  waiting: { label: "Waiting", variant: "secondary" },
  resolved: { label: "Resolved", variant: "success" },
  closed: { label: "Closed", variant: "outline" },
}

export const TICKET_PRIORITY_META: Record<
  TicketPriority,
  {
    label: string
    variant: "secondary" | "outline" | "warning" | "destructive"
  }
> = {
  low: { label: "Low", variant: "secondary" },
  normal: { label: "Normal", variant: "outline" },
  high: { label: "High", variant: "warning" },
  urgent: { label: "Urgent", variant: "destructive" },
}

export const TICKET_CATEGORY_LABELS: Record<TicketCategory, string> = {
  technical: "Technical",
  billing: "Billing",
  account: "Account",
  feedback: "Feedback",
  other: "Other",
}

export const TICKET_STATUS_OPTIONS = (
  Object.entries(TICKET_STATUS_META) as [
    TicketStatus,
    (typeof TICKET_STATUS_META)[TicketStatus],
  ][]
).map(([value, meta]) => ({ value, label: meta.label }))

export const TICKET_PRIORITY_OPTIONS = (
  Object.entries(TICKET_PRIORITY_META) as [
    TicketPriority,
    (typeof TICKET_PRIORITY_META)[TicketPriority],
  ][]
).map(([value, meta]) => ({ value, label: meta.label }))

export const TICKET_CATEGORY_OPTIONS = (
  Object.entries(TICKET_CATEGORY_LABELS) as [TicketCategory, string][]
).map(([value, label]) => ({ value, label }))
