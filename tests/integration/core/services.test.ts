import { describe, expect, it } from "vitest"

import { MockDatabase } from "@/infrastructure/mock/store/mock-database"
import { NoopPersistenceAdapter } from "@/infrastructure/mock/persistence/noop-persistence"
import { createInitialMockSnapshot } from "@/infrastructure/mock/fixtures"
import { MockUserRepository } from "@/infrastructure/repositories/mock/user.mock-repository"
import { MockRoleRepository } from "@/infrastructure/repositories/mock/role.mock-repository"
import { MockNotificationRepository } from "@/infrastructure/repositories/mock/notification.mock-repository"
import { MockAuditLogRepository } from "@/infrastructure/repositories/mock/audit-log.mock-repository"
import { UserService } from "@/features/users/services/user.service"
import { RoleService } from "@/features/roles/services/role.service"
import { NotificationService } from "@/features/notifications/services/notification.service"
import { AuditLogService } from "@/features/audit-logs/services/audit-log.service"
import { fixedClock } from "@/lib/utils/clock"

const DEMO_TIME = "2026-12-08T09:00:00.000Z"

function createServices() {
  const database = new MockDatabase({
    initialSnapshot: createInitialMockSnapshot(),
    persistence: new NoopPersistenceAdapter(),
    clock: fixedClock(DEMO_TIME),
  })
  const users = new MockUserRepository(database)
  const roles = new MockRoleRepository(database)
  const notifications = new MockNotificationRepository(database)
  const auditLogs = new MockAuditLogRepository(database)

  return {
    database,
    users,
    roles,
    notifications,
    auditLogs,
    userService: new UserService(users, roles, notifications, auditLogs),
    roleService: new RoleService(roles, users),
    notificationService: new NotificationService(notifications),
    auditLogService: new AuditLogService(auditLogs),
  }
}

describe("domain services", () => {
  it("validates, normalizes, and creates users", async () => {
    const { userService } = createServices()

    const user = await userService.create({
      name: "  New User  ",
      email: "NEW@EXAMPLE.COM",
      roleId: "role_0006",
    })

    expect(user.id).toBe("usr_0051")
    expect(user.name).toBe("New User")
    expect(user.email).toBe("new@example.com")
    expect(user.status).toBe("active")
  })

  it("rejects duplicate emails, missing roles, and invalid input", async () => {
    const { userService } = createServices()

    await expect(
      userService.create({
        name: "Duplicate",
        email: "alex@example.com",
        roleId: "role_0002",
      })
    ).rejects.toMatchObject({ code: "CONFLICT" })

    await expect(
      userService.create({
        name: "Missing Role",
        email: "missing@example.com",
        roleId: "role_missing",
      })
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR" })

    await expect(
      userService.create({
        name: "X",
        email: "invalid",
        roleId: "role_0002",
      })
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR" })
  })

  it("blocks deleting referenced users and allows deleting new users", async () => {
    const { userService } = createServices()

    await expect(userService.delete("usr_0001")).rejects.toMatchObject({
      code: "CONFLICT",
    })

    const user = await userService.create({
      name: "Deletable User",
      email: "deletable@example.com",
      roleId: "role_0006",
    })

    await expect(userService.delete(user.id)).resolves.toBeUndefined()
    await expect(userService.getById(user.id)).rejects.toMatchObject({
      code: "NOT_FOUND",
    })
  })

  it("updates user status through the service", async () => {
    const { userService } = createServices()
    const updated = await userService.setStatus("usr_0002", "suspended")

    expect(updated.status).toBe("suspended")
  })

  it("rejects duplicate role names and deleting roles in use", async () => {
    const { roleService } = createServices()

    await expect(
      roleService.create({
        name: "admin",
        description: "Duplicate",
        permissions: ["dashboard.read"],
      })
    ).rejects.toMatchObject({ code: "CONFLICT" })

    await expect(roleService.delete("role_0001")).rejects.toMatchObject({
      code: "CONFLICT",
    })
  })

  it("creates and deletes an unused role", async () => {
    const { roleService } = createServices()
    const role = await roleService.create({
      name: "Support Agent",
      description: "Support access",
      permissions: ["support.read"],
    })

    expect(role.id).toBe("role_0007")
    await expect(roleService.delete(role.id)).resolves.toBeUndefined()
  })

  it("handles notification read state and missing records", async () => {
    const { notificationService } = createServices()

    await expect(
      notificationService.markRead("ntf_missing")
    ).rejects.toMatchObject({
      code: "NOT_FOUND",
    })
    await expect(
      notificationService.getById("ntf_missing")
    ).rejects.toMatchObject({
      code: "NOT_FOUND",
    })

    const notification = await notificationService.markRead("ntf_0001")
    expect(notification.read).toBe(true)
    expect(await notificationService.unreadCount("usr_0001")).toBe(2)
  })

  it("returns audit logs and rejects a missing audit log", async () => {
    const { auditLogService } = createServices()

    const result = await auditLogService.list(
      { action: "user.created" },
      { page: 1, pageSize: 10 }
    )
    expect(result.total).toBeGreaterThan(0)

    await expect(auditLogService.getById("log_missing")).rejects.toMatchObject({
      code: "NOT_FOUND",
    })
  })
})
