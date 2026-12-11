import { describe, expect, it } from "vitest"

import { createCoreServices } from "../../helpers/core-services"

describe("roles phase 7", () => {
  it("creates a custom role with a generated key and receipt", async () => {
    const { roleService, notificationService, auditLogService } =
      createCoreServices()

    const role = await roleService.createCustomRole(
      {
        name: "Support Agent",
        description: "Front-line support.",
        permissions: ["dashboard.read", "users.read", "support.read"],
      },
      { actorId: "usr_0002" }
    )

    expect(role.key).toBe("custom_support_agent")

    const audits = await auditLogService.list(
      { action: ["role.created"] },
      { page: 1, pageSize: 10 }
    )
    const receipts = await notificationService.list(
      { userId: "usr_0002" },
      { page: 1, pageSize: 20 }
    )

    expect(audits.data[0]?.entityId).toBe(role.id)
    expect(
      receipts.data.some(
        (notification) =>
          notification.title === "Role created" &&
          notification.href === `/roles/${role.id}`
      )
    ).toBe(true)
  })

  it("rejects duplicate names and duplicate generated keys", async () => {
    const { roleService } = createCoreServices()

    await roleService.createCustomRole({
      name: "Support Agent",
      permissions: ["dashboard.read"],
    })

    await expect(
      roleService.createCustomRole({
        name: "Support Agent",
        permissions: ["dashboard.read"],
      })
    ).rejects.toMatchObject({ code: "CONFLICT" })

    await expect(
      roleService.create({
        key: "custom_support_agent",
        name: "Another Agent",
        permissions: ["dashboard.read"],
      })
    ).rejects.toMatchObject({ code: "CONFLICT" })
  })

  it("updates permissions and keeps the key immutable", async () => {
    const { roleService } = createCoreServices()
    const role = await roleService.createCustomRole({
      name: "Support Agent",
      permissions: ["dashboard.read"],
    })

    const updated = await roleService.update(role.id, {
      permissions: ["dashboard.read", "notifications.read"],
    })

    expect(updated.key).toBe(role.key)
    expect(updated.permissions).toContain("notifications.read")
  })

  it("keeps Super Admin immutable and blocks built-in deletion", async () => {
    const { roleService } = createCoreServices()

    await expect(
      roleService.update("role_0001", { description: "Changed" })
    ).rejects.toMatchObject({ code: "CONFLICT" })
    await expect(roleService.delete("role_0001")).rejects.toMatchObject({
      code: "CONFLICT",
    })
    await expect(roleService.delete("role_0002")).rejects.toMatchObject({
      code: "CONFLICT",
    })
  })

  it("deletes only unused custom roles", async () => {
    const { roleService, userService } = createCoreServices()
    const role = await roleService.createCustomRole({
      name: "Support Agent",
      permissions: ["dashboard.read"],
    })

    await userService.create({
      name: "Assigned User",
      email: "assigned@example.com",
      roleId: role.id,
    })

    expect(await roleService.getUserCount(role.id)).toBe(1)
    await expect(roleService.delete(role.id)).rejects.toMatchObject({
      code: "CONFLICT",
    })

    const unused = await roleService.createCustomRole({
      name: "Unused Role",
      permissions: ["dashboard.read"],
    })

    await expect(roleService.delete(unused.id)).resolves.toBeUndefined()
  })

  it("lists roles with user counts", async () => {
    const { roleService } = createCoreServices()
    const result = await roleService.listWithCounts(
      {},
      { page: 1, pageSize: 10 }
    )
    const superAdmin = result.data.find((row) => row.role.key === "super_admin")

    expect(superAdmin?.userCount).toBeGreaterThan(0)
    expect(result.total).toBeGreaterThanOrEqual(6)
  })
})
