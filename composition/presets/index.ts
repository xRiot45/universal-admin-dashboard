import type { DashboardPresetId } from "./preset.types"
import { crmPreset } from "./crm.preset"
import { ecommercePreset } from "./ecommerce.preset"
import { financePreset } from "./finance.preset"
import { generalBusinessPreset } from "./general-business.preset"
import { projectManagementPreset } from "./project-management.preset"
import { saasPreset } from "./saas.preset"

export type {
  DashboardChartMetricConfig,
  DashboardPreset,
  DashboardPresetCharts,
  DashboardPresetId,
  DashboardRecordViewConfig,
  DashboardWidgetConfig,
} from "./preset.types"
export { createDashboardPreset } from "./create-preset"

export const DEFAULT_DASHBOARD_PRESET_ID: DashboardPresetId = "general-business"

export const DASHBOARD_PRESETS = [
  generalBusinessPreset,
  saasPreset,
  ecommercePreset,
  financePreset,
  projectManagementPreset,
  crmPreset,
]

export function getDashboardPreset(id: DashboardPresetId) {
  return DASHBOARD_PRESETS.find((preset) => preset.id === id)
}
