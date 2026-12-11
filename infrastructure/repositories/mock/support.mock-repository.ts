import type {
  PaginatedResult,
  PaginationParams,
  SortParams,
} from "@/lib/types/data"
import { AppError } from "@/lib/types/errors"
import {
  applySort,
  matchesSearch,
  normalizePagination,
  paginate,
} from "@/lib/utils/query"

import type {
  SupportFilters,
  SupportMessage,
  SupportTicket,
  TicketStatus,
} from "@/features/support/types/support.types"
import type {
  CreateTicketWithMessageInput,
  SupportRepository,
} from "@/features/support/repositories/support.repository"
import type { MockDatabase } from "@/infrastructure/mock/store/mock-database"
import { nextId } from "@/infrastructure/mock/store/next-id"

const SORT_FIELDS = new Set([
  "subject",
  "status",
  "priority",
  "createdAt",
  "updatedAt",
])
const DEFAULT_SORT: SortParams[] = [{ id: "updatedAt", desc: true }]

export class MockSupportRepository implements SupportRepository {
  constructor(private readonly database: MockDatabase) {}

  async findAllTickets(
    filters: SupportFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<SupportTicket>> {
    const tickets = this.database
      .getSnapshot()
      .supportTickets.filter(
        (ticket) =>
          matchesSearch([ticket.subject, ticket.id], filters.search) &&
          (!filters.status?.length || filters.status.includes(ticket.status)) &&
          (!filters.priority?.length ||
            filters.priority.includes(ticket.priority)) &&
          (!filters.category?.length ||
            filters.category.includes(ticket.category))
      )

    return paginate(
      applySort(tickets, sort, SORT_FIELDS, DEFAULT_SORT),
      normalizePagination(pagination)
    )
  }

  async findTicketById(id: string): Promise<SupportTicket | null> {
    return (
      this.database
        .getSnapshot()
        .supportTickets.find((ticket) => ticket.id === id) ?? null
    )
  }

  async findMessages(ticketId: string): Promise<SupportMessage[]> {
    return this.database
      .getSnapshot()
      .supportMessages.filter((message) => message.ticketId === ticketId)
      .sort((left, right) => left.createdAt.localeCompare(right.createdAt))
  }

  async countMessages(ticketId: string): Promise<number> {
    return this.database
      .getSnapshot()
      .supportMessages.filter((message) => message.ticketId === ticketId).length
  }

  async createTicketWithMessage(
    input: CreateTicketWithMessageInput
  ): Promise<{ ticket: SupportTicket; message: SupportMessage }> {
    const now = this.database.clock.now().toISOString()
    let ticket: SupportTicket | null = null
    let message: SupportMessage | null = null

    this.database.mutate((draft) => {
      ticket = {
        id: nextId(draft, "supportTickets"),
        subject: input.subject,
        requesterId: input.requesterId,
        assigneeId: input.assigneeId,
        category: input.category,
        priority: input.priority,
        status: input.status,
        createdAt: now,
        updatedAt: now,
      }
      message = {
        id: nextId(draft, "supportMessages"),
        ticketId: ticket.id,
        authorId: input.authorId,
        body: input.body,
        createdAt: now,
      }
      draft.supportTickets.unshift(ticket)
      draft.supportMessages.push(message)
    })

    if (!ticket || !message) {
      throw new AppError({
        code: "UNKNOWN",
        message: "The support ticket could not be created.",
      })
    }

    return { ticket, message }
  }

  async addReply(
    ticketId: string,
    body: string,
    authorId: string
  ): Promise<{ ticket: SupportTicket; message: SupportMessage }> {
    const now = this.database.clock.now().toISOString()
    let ticket: SupportTicket | null = null
    let message: SupportMessage | null = null

    this.database.mutate((draft) => {
      const index = draft.supportTickets.findIndex(
        (item) => item.id === ticketId
      )

      if (index === -1) {
        throw new AppError({
          code: "NOT_FOUND",
          message: `Support ticket ${ticketId} was not found.`,
        })
      }

      const existing = draft.supportTickets[index]!

      if (existing.status === "closed") {
        throw new AppError({
          code: "CONFLICT",
          message: "Closed tickets cannot receive new replies.",
          details: { ticketId },
        })
      }

      ticket = { ...existing, updatedAt: now }
      message = {
        id: nextId(draft, "supportMessages"),
        ticketId,
        authorId,
        body,
        createdAt: now,
      }
      draft.supportTickets[index] = ticket
      draft.supportMessages.push(message)
    })

    if (!ticket || !message) {
      throw new AppError({
        code: "UNKNOWN",
        message: "The reply could not be added.",
      })
    }

    return { ticket, message }
  }

  async updateStatus(id: string, status: TicketStatus): Promise<SupportTicket> {
    const now = this.database.clock.now().toISOString()
    let updated: SupportTicket | null = null

    this.database.mutate((draft) => {
      const index = draft.supportTickets.findIndex((ticket) => ticket.id === id)

      if (index === -1) {
        throw new AppError({
          code: "NOT_FOUND",
          message: `Support ticket ${id} was not found.`,
        })
      }

      const existing = draft.supportTickets[index]!

      if (existing.status === "closed") {
        throw new AppError({
          code: "CONFLICT",
          message: "Closed tickets cannot change status.",
          details: { ticketId: id },
        })
      }

      updated = { ...existing, status, updatedAt: now }
      draft.supportTickets[index] = updated
    })

    if (!updated) {
      throw new AppError({
        code: "NOT_FOUND",
        message: `Support ticket ${id} was not found.`,
      })
    }

    return updated
  }
}
