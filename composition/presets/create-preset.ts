import {
  getWidgetById,
  type WidgetId,
} from "@/composition/registries/widget.registry"
import type { DashboardPreset, DashboardPresetId } from "./preset.types"

interface PresetWidgetEntry {
  widgetId: WidgetId
  size?: "small" | "medium" | "large"
}

export function createDashboardPreset({
  id,
  name,
  description,
  defaultDateRange,
  widgets,
}: {
  id: DashboardPresetId
  name: string
  description: string
  defaultDateRange: string
  widgets: PresetWidgetEntry[]
}): DashboardPreset {
  return {
    id,
    name,
    description,
    defaultDateRange,
    widgets: widgets.map((entry, order) => {
      const definition = getWidgetById(entry.widgetId)

      if (!definition) {
        throw new Error(`Unknown widget: ${entry.widgetId}`)
      }

      return {
        widgetId: entry.widgetId,
        title: definition.name,
        size: entry.size ?? definition.defaultSize,
        order,
        visible: true,
      }
    }),
  }
}
