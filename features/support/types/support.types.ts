export type TicketStatus =
  "open" | "in_progress" | "waiting" | "resolved" | "closed"

export type TicketPriority = "low" | "normal" | "high" | "urgent"

export type TicketCategory =
  "technical" | "billing" | "account" | "feedback" | "other"

export interface SupportTicket {
  id: string
  subject: string
  requesterId: string
  assigneeId?: string
  category: TicketCategory
  priority: TicketPriority
  status: TicketStatus
  createdAt: string
  updatedAt: string
}

export interface SupportMessage {
  id: string
  ticketId: string
  authorId: string
  body: string
  createdAt: string
}

export interface SupportFilters {
  search?: string
  status?: TicketStatus[]
  priority?: TicketPriority[]
  category?: TicketCategory[]
}

export interface SupportTicketListRow {
  ticket: SupportTicket
  requester: { id: string; name: string; email: string }
  assignee: { id: string; name: string } | null
  messageCount: number
}

export interface SupportTicketMessageView {
  message: SupportMessage
  author: { id: string; name: string; email: string }
}

export interface SupportTicketDetail extends SupportTicketListRow {
  messages: SupportTicketMessageView[]
}

export interface CreateTicketInput {
  subject: string
  category: TicketCategory
  priority: TicketPriority
  message: string
  requesterId: string
}

export interface ReplyTicketInput {
  ticketId: string
  body: string
  actorId: string
}

export interface SubmitFeedbackInput {
  message: string
}
