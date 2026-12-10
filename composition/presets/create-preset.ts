import type { ModuleId } from "@/composition/registries/module.registry"
import {
  getWidgetById,
  type WidgetId,
} from "@/composition/registries/widget.registry"
import type {
  DashboardMetricConfig,
  DashboardMetricFormat,
  DashboardRange,
  DashboardRecordColumn,
} from "@/features/dashboard/types/dashboard.types"
import type {
  DashboardChartMetricConfig,
  DashboardPreset,
  DashboardPresetId,
} from "./preset.types"

interface PresetWidgetEntry {
  widgetId: WidgetId
  title?: string
  description?: string
  size?: "small" | "medium" | "large"
}

interface PresetRecordEntry {
  title: string
  description?: string
  columns: DashboardRecordColumn[]
}

export function createDashboardPreset({
  id,
  name,
  description,
  defaultRange,
  widgets,
  metrics,
  charts,
  recordView,
  quickActions,
}: {
  id: DashboardPresetId
  name: string
  description: string
  defaultRange: DashboardRange
  widgets: PresetWidgetEntry[]
  metrics: DashboardMetricConfig[]
  charts: {
    line?: DashboardChartMetricConfig
    area?: DashboardChartMetricConfig
    barCategorySet?: string
    barFormat?: DashboardMetricFormat
    barAggregation?: "sum" | "latest"
    donutCategorySet?: string
    donutAggregation?: "sum" | "latest"
  }
  recordView?: PresetRecordEntry
  quickActions?: ModuleId[]
}): DashboardPreset {
  return {
    id,
    name,
    description,
    defaultRange,
    metrics,
    charts,
    widgets: widgets.map((entry, order) => {
      const definition = getWidgetById(entry.widgetId)

      if (!definition) {
        throw new Error(`Unknown widget: ${entry.widgetId}`)
      }

      return {
        widgetId: entry.widgetId,
        title: entry.title ?? definition.name,
        description: entry.description,
        size: entry.size ?? definition.defaultSize,
        order,
        visible: true,
      }
    }),
    recordView,
    quickActions,
  }
}
