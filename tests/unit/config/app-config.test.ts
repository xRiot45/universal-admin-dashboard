import { describe, expect, it } from "vitest"

import { APP_CONFIG, appConfigSchema } from "@/composition/app.config"
import { MODULE_REGISTRY } from "@/composition/registries/module.registry"

describe("AppConfig", () => {
  it("validates the static application config", () => {
    expect(appConfigSchema.safeParse(APP_CONFIG).success).toBe(true)
    expect(APP_CONFIG.dashboardPreset).toBe("general-business")
    expect(APP_CONFIG.modules).toBe(MODULE_REGISTRY)
  })

  it("rejects duplicate modules and unknown presets", () => {
    expect(
      appConfigSchema.safeParse({
        ...APP_CONFIG,
        modules: [MODULE_REGISTRY[0], MODULE_REGISTRY[0]],
      }).success
    ).toBe(false)
    expect(
      appConfigSchema.safeParse({
        ...APP_CONFIG,
        dashboardPreset: "unknown",
      }).success
    ).toBe(false)
  })
})
