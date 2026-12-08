import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import {
  DENSITY_VALUES,
  DEFAULT_APPEARANCE,
  isDensity,
  isRadiusVariant,
  isSidebarVariant,
  isSurfaceVariant,
  isThemePresetId,
  RADIUS_VALUES,
  THEME_PRESET_IDS,
  THEME_PRESET_OPTIONS,
} from "@/lib/config/theme"

const css = readFileSync("app/globals.css", "utf8")

describe("theme config", () => {
  it("starts from the documented defaults", () => {
    expect(DEFAULT_APPEARANCE).toMatchObject({
      preset: "default",
      accentColor: null,
      radius: "modern",
      density: "compact",
      surface: "subtle",
    })
  })

  it("has unique preset ids and matching metadata", () => {
    expect(new Set(THEME_PRESET_IDS).size).toBe(THEME_PRESET_IDS.length)
    expect(THEME_PRESET_OPTIONS.map((option) => option.id)).toEqual([
      ...THEME_PRESET_IDS,
    ])

    for (const option of THEME_PRESET_OPTIONS) {
      expect(option.label.length).toBeGreaterThan(0)
      expect(option.description.length).toBeGreaterThan(0)
      expect(option.accentPreview).toMatch(/^#[0-9a-f]{6}$/i)
    }
  })

  it("defines a preset CSS selector for every preset", () => {
    for (const id of THEME_PRESET_IDS) {
      expect(css).toContain(`data-theme-preset="${id}"`)
    }
  })

  it("keeps radius and density values in the documented range", () => {
    expect(RADIUS_VALUES).toEqual({
      sharp: "0.25rem",
      subtle: "0.5rem",
      modern: "0.625rem",
      rounded: "0.875rem",
    })
    expect(DENSITY_VALUES.compact.controlHeight).toBe("2rem")
    expect(DENSITY_VALUES.balanced.controlHeight).toBe("2.25rem")
    expect(DENSITY_VALUES.comfortable.controlHeight).toBe("2.5rem")
  })

  it("narrows unknown values safely", () => {
    expect(isThemePresetId("modern-blue")).toBe(true)
    expect(isThemePresetId("unknown")).toBe(false)
    expect(isRadiusVariant("rounded")).toBe(true)
    expect(isRadiusVariant("pill")).toBe(false)
    expect(isDensity("comfortable")).toBe(true)
    expect(isDensity("dense")).toBe(false)
    expect(isSurfaceVariant("layered")).toBe(true)
    expect(isSurfaceVariant("glass")).toBe(false)
    expect(isSidebarVariant("icon-only")).toBe(true)
    expect(isSidebarVariant("hidden")).toBe(false)
  })
})
