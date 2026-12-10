import { z } from "zod"

import { PERMISSIONS } from "@/features/roles"
import type { AppearanceConfig } from "@/lib/types/theme"
import { DEFAULT_APPEARANCE } from "@/lib/config/theme"
import {
  MODULE_REGISTRY,
  type ModuleConfig,
} from "@/composition/registries/module.registry"
import {
  DEFAULT_DASHBOARD_PRESET_ID,
  DASHBOARD_PRESETS,
  getDashboardPreset,
  type DashboardPresetId,
} from "@/composition/presets"
import { getWidgetById } from "@/composition/registries/widget.registry"

export interface AppConfig {
  name: string
  description: string
  logo?: string
  modules: ModuleConfig[]
  dashboardPreset: DashboardPresetId
  appearance: AppearanceConfig
}

const moduleConfigSchema = z.strictObject({
  id: z.enum([
    "dashboard",
    "users",
    "roles",
    "analytics",
    "reports",
    "files",
    "billing",
    "audit-logs",
    "support",
    "notifications",
    "settings",
  ]),
  label: z.string().min(1),
  description: z.string().min(1),
  route: z.string().regex(/^\/[^/]/),
  icon: z.enum([
    "layout-dashboard",
    "users",
    "shield-check",
    "chart-line",
    "file-text",
    "folder-closed",
    "credit-card",
    "scroll-text",
    "life-buoy",
    "bell",
    "settings",
  ]),
  group: z.enum(["overview", "manage", "analyze", "operate", "system"]),
  phase: z.union([z.literal(6), z.literal(7), z.literal(8)]),
  enabled: z.boolean(),
  requiredPermissions: z.array(z.enum(PERMISSIONS)).min(1),
})

const appearanceSchema = z.strictObject({
  preset: z.enum([
    "default",
    "modern-blue",
    "violet-saas",
    "emerald-business",
    "neutral-minimal",
    "high-contrast",
  ]),
  accentColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .nullable(),
  radius: z.enum(["sharp", "subtle", "modern", "rounded"]),
  density: z.enum(["compact", "balanced", "comfortable"]),
  sidebar: z.strictObject({
    variant: z.enum(["expanded", "collapsed", "icon-only", "floating"]),
  }),
  typography: z.strictObject({
    fontFamily: z.string().min(1),
  }),
  surface: z.enum(["flat", "subtle", "layered"]),
  chartPalette: z.string().min(1),
})

export const appConfigSchema = z
  .strictObject({
    name: z.string().min(1),
    description: z.string().min(1),
    logo: z.string().min(1).optional(),
    modules: z.array(moduleConfigSchema).min(1),
    dashboardPreset: z.enum(
      DASHBOARD_PRESETS.map((preset) => preset.id) as [
        DashboardPresetId,
        ...DashboardPresetId[],
      ]
    ),
    appearance: appearanceSchema,
  })
  .superRefine((config, context) => {
    if (
      new Set(config.modules.map((module) => module.id)).size !==
      config.modules.length
    ) {
      context.addIssue({
        code: "custom",
        path: ["modules"],
        message: "Module IDs must be unique.",
      })
    }

    if (
      new Set(config.modules.map((module) => module.route)).size !==
      config.modules.length
    ) {
      context.addIssue({
        code: "custom",
        path: ["modules"],
        message: "Module routes must be unique.",
      })
    }

    const preset = getDashboardPreset(config.dashboardPreset)

    for (const widget of preset?.widgets ?? []) {
      if (!getWidgetById(widget.widgetId)) {
        context.addIssue({
          code: "custom",
          path: ["dashboardPreset"],
          message: `Unknown widget: ${widget.widgetId}`,
        })
      }
    }
  })

export const APP_CONFIG: AppConfig = {
  name: "Universal Admin Dashboard",
  description:
    "A compact admin workspace for teams, operations, and reporting.",
  modules: MODULE_REGISTRY,
  dashboardPreset: DEFAULT_DASHBOARD_PRESET_ID,
  appearance: DEFAULT_APPEARANCE,
}
