export type ThemeMode = "light" | "dark" | "system"

export type ThemePresetId =
  | "default"
  | "modern-blue"
  | "violet-saas"
  | "emerald-business"
  | "neutral-minimal"
  | "high-contrast"

export type RadiusVariant = "sharp" | "subtle" | "modern" | "rounded"

export type Density = "compact" | "balanced" | "comfortable"

export type SurfaceVariant = "flat" | "subtle" | "layered"

export type SidebarVariant = "expanded" | "collapsed" | "icon-only" | "floating"

export interface AppearanceConfig {
  preset: ThemePresetId
  accentColor: string | null
  radius: RadiusVariant
  density: Density
  sidebar: {
    variant: SidebarVariant
  }
  typography: {
    fontFamily: string
  }
  surface: SurfaceVariant
  chartPalette: string
}

export interface ThemeConfig extends AppearanceConfig {
  mode: ThemeMode
}
