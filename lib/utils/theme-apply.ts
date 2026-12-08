import type {
  AppearanceConfig,
  Density,
  RadiusVariant,
  SurfaceVariant,
  ThemePresetId,
} from "@/lib/types/theme"
import { getReadableForeground, normalizeHex } from "@/lib/utils/color"

export interface ResolvedAppearance {
  dataAttributes: {
    themePreset: ThemePresetId
    radius: RadiusVariant
    density: Density
    surface: SurfaceVariant
  }
  cssVariables: Record<string, string>
}

export const ACCENT_CSS_VARIABLES = [
  "--primary",
  "--primary-foreground",
  "--ring",
  "--sidebar-primary",
  "--sidebar-primary-foreground",
] as const

export function resolveAppearance(
  config: AppearanceConfig
): ResolvedAppearance {
  const cssVariables: Record<string, string> = {}
  const accent = config.accentColor ? normalizeHex(config.accentColor) : null

  if (accent) {
    const foreground = getReadableForeground(accent)

    cssVariables["--primary"] = accent
    cssVariables["--primary-foreground"] = foreground
    cssVariables["--ring"] = accent
    cssVariables["--sidebar-primary"] = accent
    cssVariables["--sidebar-primary-foreground"] = foreground
  }

  return {
    dataAttributes: {
      themePreset: config.preset,
      radius: config.radius,
      density: config.density,
      surface: config.surface,
    },
    cssVariables,
  }
}

export function applyAppearance(
  config: AppearanceConfig,
  root?: HTMLElement
): void {
  const target =
    root ?? (typeof document !== "undefined" ? document.documentElement : null)

  if (!target) {
    return
  }

  const resolved = resolveAppearance(config)

  target.dataset.themePreset = resolved.dataAttributes.themePreset
  target.dataset.radius = resolved.dataAttributes.radius
  target.dataset.density = resolved.dataAttributes.density
  target.dataset.surface = resolved.dataAttributes.surface

  for (const variable of ACCENT_CSS_VARIABLES) {
    target.style.removeProperty(variable)
  }

  for (const [variable, value] of Object.entries(resolved.cssVariables)) {
    target.style.setProperty(variable, value)
  }
}
