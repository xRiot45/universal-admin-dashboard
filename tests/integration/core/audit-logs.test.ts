import { describe, expect, it } from "vitest"

import { createCoreServices } from "../../helpers/core-services"

describe("audit logs phase 8", () => {
  it("filters by action, actor, entity, and date", async () => {
    const { auditLogService } = createCoreServices()

    const byAction = await auditLogService.list(
      { action: ["file.uploaded"] },
      { page: 1, pageSize: 50 }
    )
    expect(byAction.total).toBeGreaterThan(0)
    expect(byAction.data.every((log) => log.action === "file.uploaded")).toBe(
      true
    )

    const byActor = await auditLogService.list(
      { actorId: ["usr_0001"] },
      { page: 1, pageSize: 100 }
    )
    expect(byActor.data.every((log) => log.actorId === "usr_0001")).toBe(true)

    const byEntity = await auditLogService.list(
      { entityType: "support_ticket" },
      { page: 1, pageSize: 100 }
    )
    expect(
      byEntity.data.every((log) => log.entityType === "support_ticket")
    ).toBe(true)

    const byDate = await auditLogService.list(
      { from: "2026-12-08T00:00:00.000Z", to: "2026-12-08T23:59:59.999Z" },
      { page: 1, pageSize: 100 }
    )
    expect(byDate.data.length).toBeGreaterThan(0)
  })

  it("returns IP addresses and detail", async () => {
    const { auditLogService } = createCoreServices()
    const result = await auditLogService.list({}, { page: 1, pageSize: 1 })
    const log = result.data[0]!

    expect(log.ipAddress).toMatch(/^10\.0\./)
    await expect(auditLogService.getById(log.id)).resolves.toEqual(log)
  })
})
