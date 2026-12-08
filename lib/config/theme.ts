import type {
  AppearanceConfig,
  Density,
  RadiusVariant,
  SidebarVariant,
  SurfaceVariant,
  ThemePresetId,
} from "@/lib/types/theme"

export const APPEARANCE_STORAGE_KEY = "uad-appearance-v1"
export const THEME_MODE_STORAGE_KEY = "uad-theme-mode"
export const APPEARANCE_STORAGE_VERSION = 1 as const

export const THEME_PRESET_IDS = [
  "default",
  "modern-blue",
  "violet-saas",
  "emerald-business",
  "neutral-minimal",
  "high-contrast",
] as const satisfies readonly ThemePresetId[]

export const RADIUS_VALUES: Record<RadiusVariant, string> = {
  sharp: "0.25rem",
  subtle: "0.5rem",
  modern: "0.625rem",
  rounded: "0.875rem",
}

export const DENSITY_VALUES: Record<
  Density,
  {
    controlHeight: string
    tableCellPadding: string
    cardPadding: string
  }
> = {
  compact: {
    controlHeight: "2rem",
    tableCellPadding: "0.5rem",
    cardPadding: "1rem",
  },
  balanced: {
    controlHeight: "2.25rem",
    tableCellPadding: "0.75rem",
    cardPadding: "1.25rem",
  },
  comfortable: {
    controlHeight: "2.5rem",
    tableCellPadding: "1rem",
    cardPadding: "1.5rem",
  },
}

export interface ThemePresetOption {
  id: ThemePresetId
  label: string
  description: string
  accentPreview: string
}

export const THEME_PRESET_OPTIONS: ThemePresetOption[] = [
  {
    id: "default",
    label: "Default Enterprise",
    description: "Neutral, restrained, and built for dense administration.",
    accentPreview: "#171717",
  },
  {
    id: "modern-blue",
    label: "Modern Blue",
    description: "A clear blue accent for analytics and operations.",
    accentPreview: "#2563eb",
  },
  {
    id: "violet-saas",
    label: "Violet SaaS",
    description: "A vivid violet accent for product-led teams.",
    accentPreview: "#7c3aed",
  },
  {
    id: "emerald-business",
    label: "Emerald Business",
    description: "A grounded green accent for finance and growth.",
    accentPreview: "#047857",
  },
  {
    id: "neutral-minimal",
    label: "Neutral Minimal",
    description: "Low-chroma surfaces with a quieter border system.",
    accentPreview: "#262626",
  },
  {
    id: "high-contrast",
    label: "High Contrast",
    description: "Maximum separation for low-vision and bright rooms.",
    accentPreview: "#000000",
  },
]

export const RADIUS_OPTIONS: Array<{
  value: RadiusVariant
  label: string
  description: string
}> = [
  { value: "sharp", label: "Sharp", description: "Crisp 4px corners." },
  { value: "subtle", label: "Subtle", description: "Quiet 8px corners." },
  { value: "modern", label: "Modern", description: "Default 10px corners." },
  { value: "rounded", label: "Rounded", description: "Soft 14px corners." },
]

export const DENSITY_OPTIONS: Array<{
  value: Density
  label: string
  description: string
}> = [
  {
    value: "compact",
    label: "Compact",
    description: "Tighter controls and rows for dense work.",
  },
  {
    value: "balanced",
    label: "Balanced",
    description: "More breathing room without losing density.",
  },
  {
    value: "comfortable",
    label: "Comfortable",
    description: "Larger targets and softer spacing.",
  },
]

export const DEFAULT_APPEARANCE: AppearanceConfig = {
  preset: "default",
  accentColor: null,
  radius: "modern",
  density: "compact",
  sidebar: { variant: "expanded" },
  typography: { fontFamily: "Geist" },
  surface: "subtle",
  chartPalette: "default",
}

export function isThemePresetId(value: unknown): value is ThemePresetId {
  return (
    typeof value === "string" &&
    (THEME_PRESET_IDS as readonly string[]).includes(value)
  )
}

export function isRadiusVariant(value: unknown): value is RadiusVariant {
  return (
    value === "sharp" ||
    value === "subtle" ||
    value === "modern" ||
    value === "rounded"
  )
}

export function isDensity(value: unknown): value is Density {
  return value === "compact" || value === "balanced" || value === "comfortable"
}

export function isSurfaceVariant(value: unknown): value is SurfaceVariant {
  return value === "flat" || value === "subtle" || value === "layered"
}

export function isSidebarVariant(value: unknown): value is SidebarVariant {
  return (
    value === "expanded" ||
    value === "collapsed" ||
    value === "icon-only" ||
    value === "floating"
  )
}
