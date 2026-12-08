import { describe, expect, it } from "vitest"

import {
  getContrastRatio,
  getReadableForeground,
  normalizeHex,
  validateCustomAccent,
} from "@/lib/utils/color"

describe("color utilities", () => {
  it("normalizes six digit hex values", () => {
    expect(normalizeHex("#AABBCC")).toBe("#aabbcc")
    expect(normalizeHex("aabbcc")).toBe("#aabbcc")
  })

  it("rejects shorthand and non-hex values", () => {
    expect(normalizeHex("ABC")).toBeNull()
    expect(normalizeHex("rgb(0 0 0)")).toBeNull()
    expect(normalizeHex("")).toBeNull()
  })

  it("computes the WCAG contrast extremes", () => {
    expect(getContrastRatio("#ffffff", "#000000")).toBeCloseTo(21, 5)
    expect(getContrastRatio("#777777", "#ffffff")).toBeLessThan(4.5)
  })

  it("chooses the readable foreground", () => {
    expect(getReadableForeground("#000000")).toBe("#ffffff")
    expect(getReadableForeground("#ffffff")).toBe("#000000")
  })

  it("accepts an accessible custom accent", () => {
    const result = validateCustomAccent("#2563eb")

    expect(result.valid).toBe(true)
    expect(result.foreground).toBe("#ffffff")
    expect(result.errors).toEqual([])
  })

  it("rejects an accent that is too light for the light background", () => {
    const result = validateCustomAccent("#ffffff")

    expect(result.valid).toBe(false)
    expect(result.errors.length).toBeGreaterThan(0)
  })

  it("rejects an accent that is too dark for the dark background", () => {
    const result = validateCustomAccent("#000000")

    expect(result.valid).toBe(false)
    expect(result.errors.length).toBeGreaterThan(0)
  })
})
