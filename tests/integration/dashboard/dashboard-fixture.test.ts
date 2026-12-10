import { describe, expect, it } from "vitest"

import { DASHBOARD_PRESETS, getDashboardPreset } from "@/composition/presets"
import { createDashboardFixture } from "@/infrastructure/mock/datasets/dashboard.mock"
import { getDashboardPeriod } from "@/features/dashboard/utils/date-range"

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

describe("dashboard fixture", () => {
  it("creates deterministic data for every preset", () => {
    const first = createDashboardFixture("saas")
    const second = createDashboardFixture("saas")

    expect(first).toEqual(second)
    expect(first.metricDays).toHaveLength(180)
    expect(first.asOf).toBe("2026-12-08T09:00:00.000Z")
  })

  it("provides enough data and valid references for every preset", () => {
    for (const preset of DASHBOARD_PRESETS) {
      const fixture = createDashboardFixture(preset.id)
      const chartMetricKeys = [
        preset.charts.line?.metricKey,
        preset.charts.area?.metricKey,
      ].filter((key): key is NonNullable<typeof key> => Boolean(key))

      expect(fixture.metricDays).toHaveLength(180)
      expect(fixture.activities).toHaveLength(28)
      expect(fixture.records).toHaveLength(24)
      expect(fixture.progress.length).toBeGreaterThanOrEqual(4)
      expect(fixture.deadlines).toHaveLength(5)

      for (const key of chartMetricKeys) {
        expect(fixture.metricDays[0]?.values[key]).toBeTypeOf("number")
      }

      if (preset.charts.barCategorySet) {
        expect(
          fixture.categorySets.some(
            (set) => set.id === preset.charts.barCategorySet
          )
        ).toBe(true)
      }

      if (preset.charts.donutCategorySet) {
        expect(
          fixture.categorySets.some(
            (set) => set.id === preset.charts.donutCategorySet
          )
        ).toBe(true)
      }

      for (const day of fixture.metricDays) {
        expect(day.date).toMatch(DATE_PATTERN)
        for (const value of Object.values(day.values)) {
          expect(Number.isFinite(value)).toBe(true)
          expect(value).toBeGreaterThanOrEqual(0)
        }
      }

      for (const row of fixture.records) {
        expect(String(row.values.date)).toMatch(DATE_PATTERN)
      }
    }
  })

  it("covers the longest comparison window", () => {
    const fixture = createDashboardFixture("finance")
    const period = getDashboardPeriod(fixture.asOf, 90)

    expect(fixture.metricDays[0]?.date).toBe(period.previousFrom)
    expect(fixture.metricDays.at(-1)?.date).toBe(period.to)
    expect(getDashboardPreset("finance")?.defaultRange).toBe(90)
  })
})
