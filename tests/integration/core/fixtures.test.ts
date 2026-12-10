import { describe, expect, it } from "vitest"

import { auditLogSchema } from "@/features/audit-logs/schemas/audit-log.schema"
import { fileSchema } from "@/features/files/schemas/file.schema"
import { notificationSchema } from "@/features/notifications/schemas/notification.schema"
import { roleSchema } from "@/features/roles/schemas/role.schema"
import {
  supportMessageSchema,
  supportTicketSchema,
} from "@/features/support/schemas/support.schema"
import { userSchema } from "@/features/users/schemas/user.schema"
import { createInitialMockSnapshot } from "@/infrastructure/mock/fixtures"
import { assertReferentialIntegrity } from "@/infrastructure/mock/store/referential-integrity"

describe("fixtures", () => {
  const snapshot = createInitialMockSnapshot()

  it("has the documented collection counts", () => {
    expect(snapshot.users).toHaveLength(50)
    expect(snapshot.roles).toHaveLength(6)
    expect(snapshot.notifications).toHaveLength(30)
    expect(snapshot.auditLogs).toHaveLength(60)
    expect(snapshot.files).toHaveLength(18)
    expect(snapshot.supportTickets).toHaveLength(12)
    expect(snapshot.supportMessages).toHaveLength(32)
    expect(snapshot.sequences).toEqual({
      users: 50,
      roles: 6,
      notifications: 30,
      auditLogs: 60,
      files: 18,
      supportTickets: 12,
      supportMessages: 32,
    })
  })

  it("validates every record against the domain schemas", () => {
    expect(() =>
      snapshot.users.forEach((item) => userSchema.parse(item))
    ).not.toThrow()
    expect(() =>
      snapshot.roles.forEach((item) => roleSchema.parse(item))
    ).not.toThrow()
    expect(() =>
      snapshot.notifications.forEach((item) => notificationSchema.parse(item))
    ).not.toThrow()
    expect(() =>
      snapshot.auditLogs.forEach((item) => auditLogSchema.parse(item))
    ).not.toThrow()
    expect(() =>
      snapshot.files.forEach((item) => fileSchema.parse(item))
    ).not.toThrow()
    expect(() =>
      snapshot.supportTickets.forEach((item) => supportTicketSchema.parse(item))
    ).not.toThrow()
    expect(() =>
      snapshot.supportMessages.forEach((item) =>
        supportMessageSchema.parse(item)
      )
    ).not.toThrow()
  })

  it("maps stable role keys and grants all roles settings access", () => {
    expect(snapshot.roles.map((role) => role.key)).toEqual([
      "super_admin",
      "admin",
      "manager",
      "staff",
      "viewer",
      "auditor",
    ])

    for (const role of snapshot.roles) {
      expect(role.permissions).toContain("settings.read")
    }

    expect(
      snapshot.roles.find((role) => role.key === "auditor")?.permissions
    ).toEqual([
      "dashboard.read",
      "users.read",
      "reports.read",
      "audit_logs.read",
      "settings.read",
    ])
  })

  it("passes referential integrity", () => {
    expect(() => assertReferentialIntegrity(snapshot)).not.toThrow()
  })

  it("has the documented status and read distribution", () => {
    expect(
      snapshot.users.filter((user) => user.status === "active")
    ).toHaveLength(40)
    expect(
      snapshot.users.filter((user) => user.status === "inactive")
    ).toHaveLength(4)
    expect(
      snapshot.users.filter((user) => user.status === "invited")
    ).toHaveLength(3)
    expect(
      snapshot.users.filter((user) => user.status === "suspended")
    ).toHaveLength(3)
    expect(
      snapshot.notifications.filter((notification) => notification.read)
    ).toHaveLength(12)
    expect(
      snapshot.notifications.filter((notification) => !notification.read)
    ).toHaveLength(18)
  })

  it("returns a fresh mutable snapshot every call", () => {
    const first = createInitialMockSnapshot()
    const second = createInitialMockSnapshot()

    first.users[0] = { ...first.users[0]!, name: "Changed" }

    expect(second.users[0]?.name).not.toBe("Changed")
  })
})
