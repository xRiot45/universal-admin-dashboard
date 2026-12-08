import { describe, expect, it } from "vitest"

import { APPEARANCE_STORAGE_KEY, THEME_PRESET_IDS } from "@/lib/config/theme"
import { buildAppearanceInitScript } from "@/lib/utils/theme-script"

describe("appearance init script", () => {
  const script = buildAppearanceInitScript()

  it("reads the versioned storage key", () => {
    expect(script).toContain(APPEARANCE_STORAGE_KEY)
    expect(script).toContain("parsed.version")
  })

  it("mentions every preset id", () => {
    for (const id of THEME_PRESET_IDS) {
      expect(script).toContain(id)
    }
  })

  it("sets the expected data attributes and accent variables", () => {
    expect(script).toContain("root.dataset.themePreset")
    expect(script).toContain("root.dataset.radius")
    expect(script).toContain("root.dataset.density")
    expect(script).toContain("root.dataset.surface")
    expect(script).toContain("root.dataset.sidebar")
    expect(script).toContain("--primary")
    expect(script).toContain("--primary-foreground")
  })

  it("carries every sidebar variant into the first paint", () => {
    for (const variant of ["expanded", "collapsed", "icon-only", "floating"]) {
      expect(script).toContain(variant)
    }
  })

  it("does not contain credentials or a closing script tag", () => {
    expect(script.toLowerCase()).not.toContain("password")
    expect(script.toLowerCase()).not.toContain("token")
    expect(script).not.toContain("</script>")
  })
})
