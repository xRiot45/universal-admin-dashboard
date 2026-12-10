import { describe, expect, it } from "vitest"

import { PERMISSIONS } from "@/features/roles/types/role.types"
import { roleSchema } from "@/features/roles/schemas/role.schema"
import {
  createUserSchema,
  userSchema,
} from "@/features/users/schemas/user.schema"
import { notificationSchema } from "@/features/notifications/schemas/notification.schema"
import { auditLogSchema } from "@/features/audit-logs/schemas/audit-log.schema"

const USER = {
  id: "usr_0001",
  name: "Alex Super Admin",
  email: "alex@example.com",
  roleId: "role_0001",
  status: "active" as const,
  createdAt: "2026-12-08T09:00:00.000Z",
  updatedAt: "2026-12-08T09:00:00.000Z",
}

describe("domain schemas", () => {
  it("has a unique permission catalog with settings read access", () => {
    expect(PERMISSIONS).toHaveLength(23)
    expect(PERMISSIONS).toContain("settings.read")
    expect(new Set(PERMISSIONS).size).toBe(PERMISSIONS.length)
  })

  it("validates users and normalizes create input", () => {
    expect(userSchema.safeParse(USER).success).toBe(true)
    expect(
      createUserSchema.parse({
        name: "  Alex  ",
        email: "ALEX@EXAMPLE.COM",
        roleId: " role_0001 ",
      })
    ).toMatchObject({
      name: "Alex",
      email: "alex@example.com",
      roleId: "role_0001",
      status: "active",
    })
    expect(
      userSchema.safeParse({ ...USER, email: "not-an-email" }).success
    ).toBe(false)
    expect(userSchema.safeParse({ ...USER, status: "deleted" }).success).toBe(
      false
    )
  })

  it("validates roles, stable keys, and duplicate or unknown permissions", () => {
    const role = {
      id: "role_0001",
      key: "super_admin",
      name: "Super Admin",
      description: "All permissions",
      permissions: ["users.read", "audit_logs.read"],
      createdAt: "2026-12-08T09:00:00.000Z",
      updatedAt: "2026-12-08T09:00:00.000Z",
    }

    expect(roleSchema.safeParse(role).success).toBe(true)
    expect(
      roleSchema.safeParse({
        ...role,
        permissions: ["users.read", "users.read"],
      }).success
    ).toBe(false)
    expect(
      roleSchema.safeParse({
        ...role,
        permissions: ["users.unknown"],
      }).success
    ).toBe(false)
    expect(roleSchema.safeParse({ ...role, key: "owner" }).success).toBe(false)
    expect(roleSchema.safeParse({ ...role, key: undefined }).success).toBe(
      false
    )
  })

  it("validates notification hrefs and timestamps", () => {
    const notification = {
      id: "ntf_0001",
      userId: "usr_0001",
      category: "system",
      title: "Welcome",
      message: "The workspace is ready.",
      read: false,
      href: "/dashboard",
      createdAt: "2026-12-08T09:00:00.000Z",
    }

    expect(notificationSchema.safeParse(notification).success).toBe(true)
    expect(
      notificationSchema.safeParse({ ...notification, href: "dashboard" })
        .success
    ).toBe(false)
    expect(
      notificationSchema.safeParse({
        ...notification,
        href: "https://example.com/help",
      }).success
    ).toBe(true)
    expect(
      notificationSchema.safeParse({
        ...notification,
        createdAt: "2026-12-08 09:00",
      }).success
    ).toBe(false)
  })

  it("validates audit log metadata", () => {
    const log = {
      id: "log_0001",
      actorId: "usr_0001",
      action: "user.created",
      entityType: "user",
      entityId: "usr_0002",
      summary: "Created a user.",
      metadata: { source: "fixture", count: 1 },
      createdAt: "2026-12-08T09:00:00.000Z",
    }

    expect(auditLogSchema.safeParse(log).success).toBe(true)
    expect(
      auditLogSchema.safeParse({
        ...log,
        metadata: { invalid: () => null },
      }).success
    ).toBe(false)
  })
})
