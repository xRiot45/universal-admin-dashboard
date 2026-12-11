import { describe, expect, it } from "vitest"

import { createCoreServices } from "../../helpers/core-services"
import type {
  TicketPriority,
  TicketStatus,
} from "@/features/support/types/support.types"
import type { UserStatus } from "@/features/users/types/user.types"
import { fetchAllPages } from "@/lib/utils/fetch-all-pages"

describe("data experience queries", () => {
  it("filters users with multiple statuses and roles", async () => {
    const { userService } = createCoreServices()
    const statuses: UserStatus[] = ["active", "invited"]
    const roleIds = ["role_0002", "role_0006"]
    const result = await userService.list(
      { status: statuses, roleId: roleIds },
      { page: 1, pageSize: 100 }
    )

    expect(result.data.length).toBeGreaterThan(0)
    expect(
      result.data.every(
        (user) =>
          statuses.includes(user.status) && roleIds.includes(user.roleId)
      )
    ).toBe(true)
  })

  it("filters support tickets with facet arrays", async () => {
    const { supportService } = createCoreServices()
    const statuses: TicketStatus[] = ["open", "in_progress"]
    const priorities: TicketPriority[] = ["high", "urgent"]
    const result = await supportService.list(
      {
        status: statuses,
        priority: priorities,
      },
      { page: 1, pageSize: 100 }
    )

    expect(result.data.length).toBeGreaterThan(0)
    expect(
      result.data.every(
        (row) =>
          statuses.includes(row.ticket.status) &&
          priorities.includes(row.ticket.priority)
      )
    ).toBe(true)
  })

  it("filters audit logs with multiple actions and actors", async () => {
    const { auditLogService } = createCoreServices()
    const actions = ["user.created", "role.created"]
    const actorIds = ["usr_0002"]
    const result = await auditLogService.list(
      { action: actions, actorId: actorIds },
      { page: 1, pageSize: 100 }
    )

    expect(
      result.data.every(
        (log) => actions.includes(log.action) && actorIds.includes(log.actorId)
      )
    ).toBe(true)
  })

  it("exports filtered users in the active sort order", async () => {
    const { userService } = createCoreServices()
    const rows = await fetchAllPages((pagination) =>
      userService.list({ status: ["active"] }, pagination, [
        { id: "name", desc: false },
      ])
    )
    const names = rows.map((user) => user.name.toLowerCase())

    expect(rows.length).toBeGreaterThan(0)
    expect(rows.every((user) => user.status === "active")).toBe(true)
    expect(names).toEqual([...names].sort())
  })

  it("creates valid imported users and rejects duplicate email", async () => {
    const { userService, auditLogService, notificationService } =
      createCoreServices()
    const beforeAudit = await auditLogService.list(
      { action: ["user.created"] },
      { page: 1, pageSize: 100 }
    )
    const beforeNotifications = await notificationService.list(
      { userId: "usr_0002" },
      { page: 1, pageSize: 10 }
    )

    await userService.create(
      {
        name: "Import Alpha",
        email: "import.alpha@example.com",
        roleId: "role_0006",
      },
      { actorId: "usr_0002" }
    )
    await expect(
      userService.create(
        {
          name: "Import Duplicate",
          email: "IMPORT.ALPHA@example.com",
          roleId: "role_0006",
        },
        { actorId: "usr_0002" }
      )
    ).rejects.toMatchObject({ code: "CONFLICT" })

    const afterAudit = await auditLogService.list(
      { action: ["user.created"] },
      { page: 1, pageSize: 100 }
    )
    const afterNotifications = await notificationService.list(
      { userId: "usr_0002" },
      { page: 1, pageSize: 10 }
    )

    expect(afterAudit.total).toBe(beforeAudit.total + 1)
    expect(afterNotifications.total).toBe(beforeNotifications.total + 1)
  })

  it("loads every report for client-side mode", async () => {
    const { reportService } = createCoreServices()
    const reports = await fetchAllPages((pagination) =>
      reportService.list({}, pagination, [])
    )

    expect(reports).toHaveLength(8)
  })
})
