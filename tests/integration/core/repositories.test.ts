import { describe, expect, it } from "vitest"

import { MockDatabase } from "@/infrastructure/mock/store/mock-database"
import { NoopPersistenceAdapter } from "@/infrastructure/mock/persistence/noop-persistence"
import { createInitialMockSnapshot } from "@/infrastructure/mock/fixtures"
import { MockUserRepository } from "@/infrastructure/repositories/mock/user.mock-repository"
import { MockRoleRepository } from "@/infrastructure/repositories/mock/role.mock-repository"
import { MockNotificationRepository } from "@/infrastructure/repositories/mock/notification.mock-repository"
import { MockAuditLogRepository } from "@/infrastructure/repositories/mock/audit-log.mock-repository"
import { fixedClock } from "@/lib/utils/clock"

const DEMO_TIME = "2026-12-08T09:00:00.000Z"

function createDatabase() {
  return new MockDatabase({
    initialSnapshot: createInitialMockSnapshot(),
    persistence: new NoopPersistenceAdapter(),
    clock: fixedClock(DEMO_TIME),
  })
}

describe("mock repositories", () => {
  it("lists users with filter, search, sort, and pagination", async () => {
    const repository = new MockUserRepository(createDatabase())

    const result = await repository.findAll(
      { search: "alex", status: ["active"] },
      { page: 1, pageSize: 5 },
      [{ id: "name", desc: false }]
    )

    expect(result.total).toBeGreaterThan(0)
    expect(result.data[0]?.email).toBe("alex@example.com")
    expect(result.page).toBe(1)
    expect(result.pageSize).toBe(5)
  })

  it("creates, updates, and deletes users with deterministic values", async () => {
    const repository = new MockUserRepository(createDatabase())

    const created = await repository.create({
      name: "Test User",
      email: "test@example.com",
      roleId: "role_0006",
    })

    expect(created.id).toBe("usr_0051")
    expect(created.status).toBe("active")
    expect(created.createdAt).toBe(DEMO_TIME)

    const updated = await repository.update(created.id, {
      name: "Renamed User",
    })

    expect(updated.name).toBe("Renamed User")
    expect(updated.email).toBe("test@example.com")

    await repository.delete(created.id)
    expect(await repository.findById(created.id)).toBeNull()
  })

  it("returns null for a missing user and rejects unknown sort fields", async () => {
    const repository = new MockUserRepository(createDatabase())

    expect(await repository.findById("usr_missing")).toBeNull()

    await expect(
      repository.findAll({}, { page: 1, pageSize: 10 }, [
        { id: "password", desc: false },
      ])
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR" })
  })

  it("creates, updates, and deletes unused roles", async () => {
    const repository = new MockRoleRepository(createDatabase())

    const created = await repository.create({
      key: "viewer",
      name: "Support Agent",
      description: "Support access",
      permissions: ["support.read", "notifications.read"],
    })

    expect(created.id).toBe("role_0007")

    const updated = await repository.update(created.id, {
      description: "Updated description",
    })
    expect(updated.description).toBe("Updated description")

    const listed = await repository.findAll(
      { permission: "support.read" },
      { page: 1, pageSize: 20 }
    )
    expect(listed.data.some((role) => role.id === created.id)).toBe(true)

    await repository.delete(created.id)
    expect(await repository.findById(created.id)).toBeNull()
  })

  it("filters and sorts notifications", async () => {
    const repository = new MockNotificationRepository(createDatabase())

    const unread = await repository.findAll(
      { read: false },
      { page: 1, pageSize: 100 },
      [{ id: "createdAt", desc: true }]
    )

    expect(unread.total).toBe(18)
    expect(unread.data.every((notification) => !notification.read)).toBe(true)

    const count = await repository.unreadCount("usr_0001")
    expect(count).toBe(3)
  })

  it("marks notifications read idempotently", async () => {
    const repository = new MockNotificationRepository(createDatabase())
    const first = await repository.markRead("ntf_0001")

    expect(first.read).toBe(true)
    expect(first.readAt).toBe(DEMO_TIME)

    const second = await repository.markRead("ntf_0001")
    expect(second.readAt).toBe(DEMO_TIME)

    const changed = await repository.markAllRead("usr_0001")
    expect(changed).toBe(2)
  })

  it("marks all notifications read for a user", async () => {
    const repository = new MockNotificationRepository(createDatabase())
    const changed = await repository.markAllRead("usr_0002")

    expect(changed).toBe(3)
    expect(await repository.unreadCount("usr_0002")).toBe(0)
  })

  it("filters and reads audit logs", async () => {
    const repository = new MockAuditLogRepository(createDatabase())

    const result = await repository.findAll(
      { action: ["role.updated"] },
      { page: 1, pageSize: 100 }
    )

    expect(result.total).toBeGreaterThan(0)
    expect(result.data.every((entry) => entry.action === "role.updated")).toBe(
      true
    )

    const found = await repository.findById(result.data[0]!.id)
    expect(found?.id).toBe(result.data[0]!.id)
  })
})
