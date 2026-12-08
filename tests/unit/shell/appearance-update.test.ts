import { describe, expect, it } from "vitest"

import { DEFAULT_APPEARANCE } from "@/lib/config/theme"
import { mergeAppearanceConfig } from "@/components/theme/appearance-provider"

describe("appearance updates", () => {
  it("merges nested shell settings without mutating the current config", () => {
    const current = {
      ...DEFAULT_APPEARANCE,
      sidebar: { variant: "expanded" as const },
      typography: { fontFamily: "Geist" },
    }

    const next = mergeAppearanceConfig(current, {
      sidebar: { variant: "floating" },
    })

    expect(next.sidebar.variant).toBe("floating")
    expect(next.typography.fontFamily).toBe("Geist")
    expect(current.sidebar.variant).toBe("expanded")
  })
})
