import { describe, expect, it } from "vitest"

import { createCoreServices } from "../../helpers/core-services"

describe("support phase 8", () => {
  it("creates a ticket and first message atomically with audit", async () => {
    const { supportService, auditLogService, database } = createCoreServices()
    const notificationsBefore = database.getSnapshot().notifications.length

    const ticket = await supportService.create(
      {
        subject: "Cannot open a report",
        category: "technical",
        priority: "high",
        message: "The report detail page does not open from the list.",
      },
      { actorId: "usr_0004" }
    )

    expect(ticket.id).toBe("tkt_0013")
    expect(ticket.requesterId).toBe("usr_0004")
    expect(ticket.status).toBe("open")

    const detail = await supportService.getById(ticket.id)
    expect(detail.messages).toHaveLength(1)
    expect(detail.messages[0]?.message.body).toContain("report detail")

    const audits = await auditLogService.list(
      { action: ["support.ticket_created"] },
      { page: 1, pageSize: 10 }
    )
    expect(audits.data[0]?.entityId).toBe(ticket.id)
    expect(audits.data[0]?.actorId).toBe("usr_0004")
    expect(database.getSnapshot().notifications.length).toBe(
      notificationsBefore
    )
  })

  it("adds replies and changes status", async () => {
    const { supportService, auditLogService } = createCoreServices()
    const reply = await supportService.reply(
      "tkt_0001",
      "A useful follow-up.",
      { actorId: "usr_0004" }
    )

    expect(reply.message.body).toBe("A useful follow-up.")
    const updated = await supportService.updateStatus("tkt_0001", "resolved", {
      actorId: "usr_0004",
    })
    expect(updated.status).toBe("resolved")

    const audits = await auditLogService.list({}, { page: 1, pageSize: 20 })
    const actions = audits.data.map((log) => log.action)
    expect(actions).toContain("support.replied")
    expect(actions).toContain("support.status_changed")
  })

  it("treats closed tickets as terminal", async () => {
    const { supportService } = createCoreServices()

    await expect(
      supportService.reply("tkt_0004", "Should fail.", {
        actorId: "usr_0004",
      })
    ).rejects.toMatchObject({ code: "CONFLICT" })

    await expect(
      supportService.updateStatus("tkt_0004", "open", {
        actorId: "usr_0004",
      })
    ).rejects.toMatchObject({ code: "CONFLICT" })
  })

  it("creates feedback as a feedback ticket", async () => {
    const { supportService } = createCoreServices()
    const ticket = await supportService.submitFeedback(
      { message: "Please add a high-contrast theme." },
      { actorId: "usr_0006" }
    )

    expect(ticket.category).toBe("feedback")
    expect(ticket.subject).toBe("Workspace feedback")
  })

  it("returns list rows with requester and message count", async () => {
    const { supportService } = createCoreServices()
    const result = await supportService.list({}, { page: 1, pageSize: 10 })

    expect(result.total).toBe(12)
    expect(result.data[0]?.requester.name).toBeTruthy()
    expect(result.data[0]?.messageCount).toBeGreaterThan(0)
  })
})
