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
import { MODULE_REGISTRY } from "@/composition/registries/module.registry"
import { DASHBOARD_RANGES } from "@/features/dashboard/types/dashboard.types"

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
      expect(
        new Set(preset.widgets.map((widget) => widget.widgetId)).size
      ).toBe(preset.widgets.length)
      expect(new Set(preset.widgets.map((widget) => widget.order)).size).toBe(
        preset.widgets.length
      )

      for (const widget of preset.widgets) {
        expect(widgetIds.has(widget.widgetId)).toBe(true)
        expect(widget.title.length).toBeGreaterThan(0)
      }
    }

    expect(
      DASHBOARD_PRESETS.find((preset) => preset.id === "general-business")
        ?.widgets
    ).toHaveLength(6)
    expect(
      DASHBOARD_PRESETS.filter(
        (preset) => preset.id !== "general-business"
      ).every((preset) => preset.widgets.length === 5)
    ).toBe(true)
  })

  it("uses every registered widget kind across presets", () => {
    const usedKinds = new Set(
      DASHBOARD_PRESETS.flatMap((preset) =>
        preset.widgets.map((widget) => getWidgetById(widget.widgetId)?.kind)
      )
    )

    expect(usedKinds).toEqual(new Set(WIDGET_REGISTRY.map((item) => item.kind)))
  })

  it("has one primary metric and three secondary metrics per preset", () => {
    for (const preset of DASHBOARD_PRESETS) {
      expect(preset.metrics).toHaveLength(4)
      expect(
        preset.metrics.filter((metric) => metric.emphasis === "primary")
      ).toHaveLength(1)
      expect(
        preset.metrics.filter((metric) => metric.emphasis === "secondary")
      ).toHaveLength(3)
    }
  })

  it("keeps chart, record, action, and range config consistent", () => {
    const moduleIds = new Set(MODULE_REGISTRY.map((module) => module.id))

    for (const preset of DASHBOARD_PRESETS) {
      expect(DASHBOARD_RANGES).toContain(preset.defaultRange)

      const kinds = new Set(
        preset.widgets.map((widget) => getWidgetById(widget.widgetId)?.kind)
      )

      if (kinds.has("line")) {
        expect(preset.charts.line).toBeDefined()
      }

      if (kinds.has("area")) {
        expect(preset.charts.area).toBeDefined()
      }

      if (kinds.has("bar")) {
        expect(preset.charts.barCategorySet).toBeTruthy()
        expect(preset.charts.barFormat).toBeTruthy()
        expect(["sum", "latest"]).toContain(
          preset.charts.barAggregation ?? "sum"
        )
      }

      if (kinds.has("donut")) {
        expect(preset.charts.donutCategorySet).toBeTruthy()
        expect(["sum", "latest"]).toContain(
          preset.charts.donutAggregation ?? "sum"
        )
      }

      if (kinds.has("table")) {
        expect(preset.recordView?.columns.length).toBeGreaterThan(0)
        expect(
          new Set(preset.recordView?.columns.map((column) => column.key)).size
        ).toBe(preset.recordView?.columns.length)
      }

      if (kinds.has("actions")) {
        expect(preset.quickActions?.length).toBeGreaterThan(0)
        for (const moduleId of preset.quickActions ?? []) {
          expect(moduleIds.has(moduleId)).toBe(true)
        }
      }
    }

    expect(
      DASHBOARD_PRESETS.filter((preset) => preset.quickActions).map(
        (preset) => preset.id
      )
    ).toEqual(["general-business"])
  })
})
