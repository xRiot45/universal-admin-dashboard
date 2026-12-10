import { describe, expect, it } from "vitest"

import {
  DASHBOARD_PRESETS,
  DEFAULT_DASHBOARD_PRESET_ID,
  getDashboardPreset,
} from "@/composition/presets"
import {
  WIDGET_REGISTRY,
  getWidgetById,
} from "@/composition/registries/widget.registry"

describe("dashboard presets and widgets", () => {
  it("keeps widget ids unique and resolves definitions", () => {
    expect(WIDGET_REGISTRY).toHaveLength(10)
    expect(new Set(WIDGET_REGISTRY.map((item) => item.id)).size).toBe(
      WIDGET_REGISTRY.length
    )
    expect(getWidgetById("metric-overview")?.kind).toBe("metric")
  })

  it("keeps the six presets and a valid default", () => {
    expect(DASHBOARD_PRESETS).toHaveLength(6)
    expect(DASHBOARD_PRESETS.map((preset) => preset.id)).toContain(
      DEFAULT_DASHBOARD_PRESET_ID
    )
    expect(getDashboardPreset(DEFAULT_DASHBOARD_PRESET_ID)).toBeDefined()
  })

  it("references only registered widgets with unique orders", () => {
    const widgetIds = new Set(WIDGET_REGISTRY.map((widget) => widget.id))

    for (const preset of DASHBOARD_PRESETS) {
      expect(preset.widgets).toHaveLength(5)
      expect(new Set(preset.widgets.map((widget) => widget.order)).size).toBe(
        preset.widgets.length
      )

      for (const widget of preset.widgets) {
        expect(widgetIds.has(widget.widgetId)).toBe(true)
        expect(widget.title.length).toBeGreaterThan(0)
      }
    }
  })
})
