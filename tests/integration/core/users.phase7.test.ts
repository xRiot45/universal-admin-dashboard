import { describe, expect, it } from "vitest"

import { applyBulkStatus } from "@/features/users/utils/bulk-status"

import { createCoreServices } from "../../helpers/core-services"

describe("users phase 7", () => {
  it("creates a user with an actor receipt and audit log", async () => {
    const { userService, notificationService, auditLogService } =
      createCoreServices()

    const user = await userService.create(
      {
        name: "Maya Turner",
        email: "maya@example.com",
        roleId: "role_0006",
      },
      { actorId: "usr_0002" }
    )

    const audits = await auditLogService.list(
      { action: ["user.created"] },
      { page: 1, pageSize: 10 }
    )
    const receipts = await notificationService.list(
      { userId: "usr_0002" },
      { page: 1, pageSize: 20 }
    )

    expect(audits.data[0]).toMatchObject({
      action: "user.created",
      entityId: user.id,
      actorId: "usr_0002",
    })
    expect(
      receipts.data.some(
        (notification) =>
          notification.title === "User created" &&
          notification.href === `/users/${user.id}`
      )
    ).toBe(true)
  })

  it("does not write side effects without an actor", async () => {
    const { userService, repositorySnapshot } = createCoreServicesWithSnapshot()

    await userService.create({
      name: "No Actor",
      email: "no-actor@example.com",
      roleId: "role_0006",
    })

    expect(repositorySnapshot().auditLogs).toBe(0)
    expect(repositorySnapshot().notifications).toBe(0)
  })

  it("records update, status, and delete side effects", async () => {
    const { userService, auditLogService } = createCoreServices()

    const user = await userService.create(
      {
        name: "Maya Turner",
        email: "maya@example.com",
        roleId: "role_0006",
      },
      { actorId: "usr_0002" }
    )
    await userService.update(
      user.id,
      { name: "Maya Bennett" },
      { actorId: "usr_0002" }
    )
    await userService.setStatus(user.id, "suspended", { actorId: "usr_0002" })
    await userService.delete(user.id, { actorId: "usr_0002" })

    const audits = await auditLogService.list({}, { page: 1, pageSize: 10 })
    const actions = audits.data.map((log) => log.action)

    expect(actions).toContain("user.created")
    expect(actions).toContain("user.updated")
    expect(actions).toContain("user.status_changed")
    expect(actions).toContain("user.deleted")
  })

  it("protects demo accounts and self deletion", async () => {
    const { userService } = createCoreServices()

    await expect(userService.delete("usr_0001")).rejects.toMatchObject({
      code: "CONFLICT",
      details: { reason: "demo_account" },
    })

    const user = await userService.create({
      name: "Self Delete",
      email: "self@example.com",
      roleId: "role_0006",
    })

    await expect(
      userService.delete(user.id, { actorId: user.id })
    ).rejects.toMatchObject({
      code: "CONFLICT",
      details: { reason: "self_delete" },
    })
  })

  it("blocks deletion while notifications or audit logs reference the user", async () => {
    const { userService, repositories } = createCoreServices()

    const withNotification = await userService.create({
      name: "Notified User",
      email: "notified@example.com",
      roleId: "role_0006",
    })
    await repositories.notifications.create({
      userId: withNotification.id,
      category: "account",
      title: "Owned notification",
      message: "This blocks deletion.",
    })

    await expect(userService.delete(withNotification.id)).rejects.toMatchObject(
      {
        code: "CONFLICT",
        details: { reason: "notifications" },
      }
    )

    const withAudit = await userService.create({
      name: "Audited User",
      email: "audited@example.com",
      roleId: "role_0006",
    })
    await repositories.auditLogs.create({
      actorId: withAudit.id,
      action: "user.updated",
      entityType: "user",
      entityId: "usr_0099",
      summary: "Audited actor.",
    })

    await expect(userService.delete(withAudit.id)).rejects.toMatchObject({
      code: "CONFLICT",
      details: { reason: "audit_logs" },
    })
  })

  it("reports partial results from the bulk status helper", async () => {
    const { userService } = createCoreServices()

    const first = await userService.create({
      name: "Bulk One",
      email: "bulk-one@example.com",
      roleId: "role_0006",
    })
    const second = await userService.create({
      name: "Bulk Two",
      email: "bulk-two@example.com",
      roleId: "role_0006",
    })

    const result = await applyBulkStatus(
      [first.id, second.id, "usr_missing"],
      "suspended",
      (id, status) => userService.setStatus(id, status)
    )

    expect(result.succeeded).toEqual([first.id, second.id])
    expect(result.failed).toHaveLength(1)
    expect(result.failed[0]?.id).toBe("usr_missing")
  })
})

function createCoreServicesWithSnapshot() {
  const services = createCoreServices()
  const snapshot = services.database.getSnapshot()

  return {
    ...services,
    repositorySnapshot: () => {
      const current = services.database.getSnapshot()

      return {
        auditLogs: current.auditLogs.length - snapshot.auditLogs.length,
        notifications:
          current.notifications.length - snapshot.notifications.length,
      }
    },
  }
}
