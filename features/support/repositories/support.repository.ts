import type {
  PaginatedResult,
  PaginationParams,
  SortParams,
} from "@/lib/types/data"

import type {
  SupportFilters,
  SupportMessage,
  SupportTicket,
  TicketStatus,
} from "../types/support.types"

export interface CreateTicketWithMessageInput {
  subject: string
  requesterId: string
  assigneeId?: string
  category: SupportTicket["category"]
  priority: SupportTicket["priority"]
  status: SupportTicket["status"]
  body: string
  authorId: string
}

export interface SupportRepository {
  findAllTickets(
    filters: SupportFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<SupportTicket>>
  findTicketById(id: string): Promise<SupportTicket | null>
  findMessages(ticketId: string): Promise<SupportMessage[]>
  countMessages(ticketId: string): Promise<number>
  createTicketWithMessage(
    input: CreateTicketWithMessageInput
  ): Promise<{ ticket: SupportTicket; message: SupportMessage }>
  addReply(
    ticketId: string,
    body: string,
    authorId: string
  ): Promise<{ ticket: SupportTicket; message: SupportMessage }>
  updateStatus(id: string, status: TicketStatus): Promise<SupportTicket>
}
