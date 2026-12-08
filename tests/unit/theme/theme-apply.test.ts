import { describe, expect, it } from "vitest"

import { DEFAULT_APPEARANCE } from "@/lib/config/theme"
import {
  ACCENT_CSS_VARIABLES,
  resolveAppearance,
} from "@/lib/utils/theme-apply"

describe("theme apply resolver", () => {
  it("resolves data attributes without an accent override", () => {
    const resolved = resolveAppearance({
      ...DEFAULT_APPEARANCE,
      preset: "modern-blue",
      radius: "rounded",
      density: "comfortable",
      surface: "layered",
    })

    expect(resolved.dataAttributes).toEqual({
      themePreset: "modern-blue",
      radius: "rounded",
      density: "comfortable",
      surface: "layered",
    })
    expect(resolved.cssVariables).toEqual({})
  })

  it("resolves accent variables and contrast foreground", () => {
    const resolved = resolveAppearance({
      ...DEFAULT_APPEARANCE,
      accentColor: "#2563eb",
    })

    expect(resolved.cssVariables["--primary"]).toBe("#2563eb")
    expect(resolved.cssVariables["--primary-foreground"]).toBe("#ffffff")
    expect(resolved.cssVariables["--ring"]).toBe("#2563eb")
    expect(resolved.cssVariables["--sidebar-primary"]).toBe("#2563eb")
    expect(Object.keys(resolved.cssVariables)).toHaveLength(
      ACCENT_CSS_VARIABLES.length
    )
  })

  it("ignores an invalid accent", () => {
    const resolved = resolveAppearance({
      ...DEFAULT_APPEARANCE,
      accentColor: "not-a-hex",
    })

    expect(resolved.cssVariables).toEqual({})
  })

  it("documents every accent variable", () => {
    expect(ACCENT_CSS_VARIABLES).toEqual([
      "--primary",
      "--primary-foreground",
      "--ring",
      "--sidebar-primary",
      "--sidebar-primary-foreground",
    ])
  })
})
