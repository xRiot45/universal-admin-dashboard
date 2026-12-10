import { describe, expect, it } from "vitest"

import { createCoreServices } from "../../helpers/core-services"

describe("reports", () => {
  it("lists, filters, and paginates deterministic reports", async () => {
    const { reportService } = createCoreServices()
    const result = await reportService.list({}, { page: 1, pageSize: 10 })

    expect(result.total).toBe(8)
    expect(result.data).toHaveLength(8)
    expect(result.data[0]?.id).toBe("rpt_0001")

    const archived = await reportService.list(
      { status: "archived" },
      { page: 1, pageSize: 10 }
    )

    expect(archived.total).toBe(1)
    expect(archived.data[0]?.title).toBe("Workspace activity")
  })

  it("searches, sorts, and returns report detail", async () => {
    const { reportService } = createCoreServices()
    const searched = await reportService.list(
      { search: "invoice" },
      { page: 1, pageSize: 10 }
    )

    expect(searched.total).toBe(1)

    const detail = await reportService.getById(searched.data[0]!.id)
    expect(detail.columns.length).toBeGreaterThan(0)
    expect(detail.rows.length).toBeGreaterThan(0)
  })

  it("rejects a missing report", async () => {
    const { reportService } = createCoreServices()

    await expect(reportService.getById("rpt_missing")).rejects.toMatchObject({
      code: "NOT_FOUND",
    })
  })
})
