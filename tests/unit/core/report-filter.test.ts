import { describe, expect, it } from "vitest"

import { createReportsFixture } from "@/infrastructure/mock/datasets/reports.mock"
import {
  filterReports,
  sortReports,
} from "@/features/reports/utils/report-filter"

const reports = createReportsFixture()

describe("report client queries", () => {
  it("filters by search, type, and status", () => {
    const search = filterReports(reports, { search: "revenue" })
    const type = filterReports(reports, { type: "support" })
    const status = filterReports(reports, { status: "archived" })

    expect(search.length).toBeGreaterThan(0)
    expect(
      search.every(
        (report) =>
          report.title.toLowerCase().includes("revenue") ||
          report.description.toLowerCase().includes("revenue") ||
          report.type.includes("revenue")
      )
    ).toBe(true)
    expect(type.every((report) => report.type === "support")).toBe(true)
    expect(status.every((report) => report.status === "archived")).toBe(true)
  })

  it("combines filters", () => {
    const filtered = filterReports(reports, {
      search: "revenue",
      status: "ready",
    })

    expect(
      filtered.every(
        (report) =>
          report.status === "ready" &&
          (report.title.toLowerCase().includes("revenue") ||
            report.description.toLowerCase().includes("revenue") ||
            report.type.includes("revenue"))
      )
    ).toBe(true)
  })

  it("sorts with the active sort and keeps fixture order when cleared", () => {
    const ascending = sortReports(reports, [{ id: "title", desc: false }])
    const cleared = sortReports(reports, [])

    expect(
      ascending[0]?.title.localeCompare(ascending[1]?.title ?? "")
    ).toBeLessThanOrEqual(0)
    expect(cleared.map((report) => report.id)).toEqual(
      reports.map((report) => report.id)
    )
  })
})
