import { describe, expect, it } from "vitest"

import {
  createTicketSchema,
  feedbackSchema,
  replyTicketSchema,
  ticketStatusSchema,
} from "@/features/support/schemas/support.schema"
import { canTransitionStatus } from "@/features/support/utils/ticket-status"

describe("support schemas", () => {
  it("validates a ticket create payload", () => {
    expect(
      createTicketSchema.safeParse({
        subject: "Cannot export report",
        category: "technical",
        priority: "high",
        message: "The CSV button does not start a download.",
      }).success
    ).toBe(true)
    expect(
      createTicketSchema.safeParse({
        subject: "Bad",
        category: "technical",
        priority: "high",
        message: "short",
      }).success
    ).toBe(false)
  })

  it("validates replies and feedback", () => {
    expect(
      replyTicketSchema.safeParse({ body: "A useful reply." }).success
    ).toBe(true)
    expect(replyTicketSchema.safeParse({ body: "" }).success).toBe(false)
    expect(
      feedbackSchema.safeParse({ message: "Please add attachments." }).success
    ).toBe(true)
  })

  it("allows status transitions except from closed", () => {
    expect(canTransitionStatus("open", "in_progress")).toBe(true)
    expect(canTransitionStatus("resolved", "open")).toBe(true)
    expect(canTransitionStatus("closed", "open")).toBe(false)
    expect(canTransitionStatus("open", "open")).toBe(false)
    expect(ticketStatusSchema.safeParse("waiting").success).toBe(true)
  })
})
