import { describe, expect, it } from "vitest"

import { fixedClock, systemClock } from "@/lib/utils/clock"

describe("clock", () => {
  it("exposes a system clock", () => {
    const first = systemClock.now()
    const second = systemClock.now()

    expect(first).toBeInstanceOf(Date)
    expect(second.getTime()).toBeGreaterThanOrEqual(first.getTime())
  })

  it("returns a fixed, non-shared date", () => {
    const clock = fixedClock("2026-12-08T09:00:00.000Z")
    const first = clock.now()
    const second = clock.now()

    expect(first.toISOString()).toBe("2026-12-08T09:00:00.000Z")
    expect(first).not.toBe(second)
  })
})
