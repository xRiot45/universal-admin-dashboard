import { describe, expect, it } from "vitest"

import {
  getDashboardPeriod,
  getRangeLabel,
  isDateInRange,
  toDateOnly,
} from "@/features/dashboard/utils/date-range"

const AS_OF = "2026-12-08T09:00:00.000Z"

describe("dashboard date range", () => {
  it("builds an inclusive current and previous window", () => {
    expect(getDashboardPeriod(AS_OF, 30)).toEqual({
      range: 30,
      rangeLabel: "Last 30 days",
      from: "2026-11-09",
      to: "2026-12-08",
      previousFrom: "2026-10-10",
      previousTo: "2026-11-08",
    })
  })

  it("builds correct windows for every range", () => {
    expect(getDashboardPeriod(AS_OF, 7)).toMatchObject({
      from: "2026-12-02",
      to: "2026-12-08",
      previousFrom: "2026-11-25",
      previousTo: "2026-12-01",
    })
    expect(getDashboardPeriod(AS_OF, 14)).toMatchObject({
      from: "2026-11-25",
      to: "2026-12-08",
    })
    expect(getDashboardPeriod(AS_OF, 90)).toMatchObject({
      from: "2026-09-10",
      to: "2026-12-08",
      previousFrom: "2026-06-12",
      previousTo: "2026-09-09",
    })
  })

  it("labels ranges and checks inclusive date membership", () => {
    expect(getRangeLabel(7)).toBe("Last 7 days")
    expect(getRangeLabel(14)).toBe("Last 14 days")
    expect(getRangeLabel(30)).toBe("Last 30 days")
    expect(getRangeLabel(90)).toBe("Last 90 days")
    expect(isDateInRange("2026-11-09", "2026-11-09", "2026-12-08")).toBe(true)
    expect(isDateInRange("2026-12-08", "2026-11-09", "2026-12-08")).toBe(true)
    expect(isDateInRange("2026-11-08", "2026-11-09", "2026-12-08")).toBe(false)
  })

  it("normalizes date-only values in UTC", () => {
    expect(toDateOnly("2026-12-08T23:30:00.000Z")).toBe("2026-12-08")
    expect(toDateOnly(new Date("2026-12-08T00:30:00.000Z"))).toBe("2026-12-08")
  })
})
