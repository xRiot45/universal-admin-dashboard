import type {
  PaginatedResult,
  PaginationParams,
  SortParams,
} from "@/lib/types/data"
import { AppError } from "@/lib/types/errors"
import { getMockIpAddress } from "@/lib/utils/mock-ip"
import { parseWithSchema } from "@/lib/utils/validation"

import type { AuditLogRepository } from "@/features/audit-logs/repositories/audit-log.repository"
import type { UserRepository } from "@/features/users/repositories/user.repository"
import {
  createTicketSchema,
  feedbackSchema,
  replyTicketSchema,
  ticketStatusSchema,
} from "../schemas/support.schema"
import { canTransitionStatus } from "../utils/ticket-status"
import type { SupportRepository } from "../repositories/support.repository"
import type {
  CreateTicketInput,
  SubmitFeedbackInput,
  SupportFilters,
  SupportMessage,
  SupportTicket,
  SupportTicketDetail,
  SupportTicketListRow,
  TicketStatus,
} from "../types/support.types"

interface SupportMutationContext {
  actorId: string
}

interface UserSummary {
  id: string
  name: string
  email: string
}

export class SupportService {
  constructor(
    private readonly support: SupportRepository,
    private readonly users: UserRepository,
    private readonly auditLogs: AuditLogRepository
  ) {}

  async list(
    filters: SupportFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<SupportTicketListRow>> {
    const result = await this.support.findAllTickets(filters, pagination, sort)
    const data = await Promise.all(
      result.data.map((ticket) => this.toListRow(ticket))
    )

    return { ...result, data }
  }

  async getById(id: string): Promise<SupportTicketDetail> {
    const ticket = await this.support.findTicketById(id)

    if (!ticket) {
      throw new AppError({
        code: "NOT_FOUND",
        message: `Support ticket ${id} was not found.`,
      })
    }

    const [row, messages] = await Promise.all([
      this.toListRow(ticket),
      this.support.findMessages(id),
    ])
    const messageViews = await Promise.all(
      messages.map(async (message) => ({
        message,
        author: await this.getUser(message.authorId),
      }))
    )

    return { ...row, messages: messageViews }
  }

  async create(
    input: Omit<CreateTicketInput, "requesterId">,
    context: SupportMutationContext
  ): Promise<SupportTicket> {
    const parsed = parseWithSchema(createTicketSchema, input)
    const { ticket } = await this.support.createTicketWithMessage({
      subject: parsed.subject,
      requesterId: context.actorId,
      category: parsed.category,
      priority: parsed.priority,
      status: "open",
      body: parsed.message,
      authorId: context.actorId,
    })

    await this.recordAudit(
      context.actorId,
      "support.ticket_created",
      ticket.id,
      `Created support ticket ${ticket.id}.`,
      { subject: ticket.subject, category: ticket.category }
    )

    return ticket
  }

  async reply(
    ticketId: string,
    body: string,
    context: SupportMutationContext
  ): Promise<{ ticket: SupportTicket; message: SupportMessage }> {
    const parsed = parseWithSchema(replyTicketSchema, { body })
    const existing = await this.support.findTicketById(ticketId)

    if (!existing) {
      throw new AppError({
        code: "NOT_FOUND",
        message: `Support ticket ${ticketId} was not found.`,
      })
    }

    if (existing.status === "closed") {
      throw new AppError({
        code: "CONFLICT",
        message: "Closed tickets cannot receive new replies.",
        details: { ticketId },
      })
    }

    const result = await this.support.addReply(
      ticketId,
      parsed.body,
      context.actorId
    )

    await this.recordAudit(
      context.actorId,
      "support.replied",
      ticketId,
      `Replied to support ticket ${ticketId}.`,
      { messageId: result.message.id }
    )

    return result
  }

  async updateStatus(
    ticketId: string,
    status: TicketStatus,
    context: SupportMutationContext
  ): Promise<SupportTicket> {
    const parsed = parseWithSchema(ticketStatusSchema, status)
    const existing = await this.support.findTicketById(ticketId)

    if (!existing) {
      throw new AppError({
        code: "NOT_FOUND",
        message: `Support ticket ${ticketId} was not found.`,
      })
    }

    if (existing.status === parsed) {
      return existing
    }

    if (!canTransitionStatus(existing.status, parsed)) {
      throw new AppError({
        code: "CONFLICT",
        message: "This ticket cannot move to that status.",
        details: { ticketId, from: existing.status, to: parsed },
      })
    }

    const updated = await this.support.updateStatus(ticketId, parsed)

    await this.recordAudit(
      context.actorId,
      "support.status_changed",
      ticketId,
      `Support ticket ${ticketId} moved to ${parsed}.`,
      { from: existing.status, to: parsed }
    )

    return updated
  }

  async submitFeedback(
    input: SubmitFeedbackInput,
    context: SupportMutationContext
  ): Promise<SupportTicket> {
    const parsed = parseWithSchema(feedbackSchema, {
      message: input.message,
    })

    return this.create(
      {
        subject: "Workspace feedback",
        category: "feedback",
        priority: "normal",
        message: parsed.message,
      },
      context
    )
  }

  private async toListRow(
    ticket: SupportTicket
  ): Promise<SupportTicketListRow> {
    const [requester, assignee, messageCount] = await Promise.all([
      this.getUser(ticket.requesterId),
      ticket.assigneeId
        ? this.getUser(ticket.assigneeId)
        : Promise.resolve(null),
      this.support.countMessages(ticket.id),
    ])

    return {
      ticket,
      requester,
      assignee: assignee ? { id: assignee.id, name: assignee.name } : null,
      messageCount,
    }
  }

  private async getUser(id: string): Promise<UserSummary> {
    const user = await this.users.findById(id)

    if (!user) {
      throw new AppError({
        code: "UNKNOWN",
        message: `Support user ${id} was not found.`,
      })
    }

    return { id: user.id, name: user.name, email: user.email }
  }

  private async recordAudit(
    actorId: string,
    action: string,
    entityId: string,
    summary: string,
    metadata: Record<string, unknown>
  ): Promise<void> {
    try {
      await this.auditLogs.create({
        actorId,
        action,
        entityType: "support_ticket",
        entityId,
        summary,
        metadata,
        ipAddress: getMockIpAddress(actorId),
      })
    } catch {
      // Audit is best-effort and must not fail the support mutation.
    }
  }
}
