import { describe, expect, it } from "vitest"

import { createCoreServices } from "../../helpers/core-services"

describe("analytics", () => {
  it("returns a ready snapshot for every preset and range", async () => {
    const { analyticsService } = createCoreServices()
    const presets = [
      "general-business",
      "saas",
      "ecommerce",
      "finance",
      "project-management",
      "crm",
    ] as const
    const ranges = [7, 14, 30, 90] as const

    for (const presetId of presets) {
      for (const range of ranges) {
        const result = await analyticsService.getSnapshot({ presetId, range })

        expect(result.status).toBe("ready")
        if (result.status === "ready") {
          expect(result.snapshot.preset.id).toBe(presetId)
          expect(result.snapshot.period.range).toBe(range)
          expect(result.snapshot.metrics.length).toBeGreaterThan(0)
        }
      }
    }
  })

  it("maps comparison and distribution for the e-commerce preset", async () => {
    const { analyticsService } = createCoreServices()
    const result = await analyticsService.getSnapshot({
      presetId: "ecommerce",
      range: 30,
    })

    expect(result.status).toBe("ready")
    if (result.status === "ready") {
      expect(result.snapshot.comparison?.rows.length).toBeGreaterThan(0)
      expect(result.snapshot.distribution?.segments.length).toBeGreaterThan(0)
    }
  })

  it("supports empty and error preview states", async () => {
    const { analyticsService } = createCoreServices()

    expect(
      (
        await analyticsService.getSnapshot({
          presetId: "general-business",
          range: 30,
          previewState: "empty",
        })
      ).status
    ).toBe("empty")
    expect(
      (
        await analyticsService.getSnapshot({
          presetId: "general-business",
          range: 30,
          previewState: "error",
        })
      ).status
    ).toBe("error")
  })

  it("is deterministic for the same query", async () => {
    const { analyticsService } = createCoreServices()
    const first = await analyticsService.getSnapshot({
      presetId: "saas",
      range: 14,
    })
    const second = await analyticsService.getSnapshot({
      presetId: "saas",
      range: 14,
    })

    expect(first).toEqual(second)
  })
})
