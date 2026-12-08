import type { SidebarVariant } from "@/lib/types/theme"

export const SIDEBAR_VARIANTS: SidebarVariant[] = [
  "expanded",
  "collapsed",
  "icon-only",
  "floating",
]

export const SIDEBAR_VARIANT_LABELS: Record<SidebarVariant, string> = {
  expanded: "Expanded",
  collapsed: "Collapsed",
  "icon-only": "Icon-only",
  floating: "Floating",
}

export const SIDEBAR_VARIANT_DESCRIPTIONS: Record<SidebarVariant, string> = {
  expanded: "Labels, groups, and workspace footer.",
  collapsed: "Icons with labels on hover.",
  "icon-only": "The most compact fixed rail.",
  floating: "A detached panel with room to breathe.",
}

export function getToggledSidebarVariant(
  variant: SidebarVariant
): SidebarVariant {
  return variant === "expanded" ? "collapsed" : "expanded"
}

export function isCompactSidebarVariant(variant: SidebarVariant): boolean {
  return variant === "collapsed" || variant === "icon-only"
}

export function getSidebarContentOffset(variant: SidebarVariant): string {
  switch (variant) {
    case "collapsed":
      return "lg:pl-[4.5rem]"
    case "icon-only":
      return "lg:pl-16"
    case "floating":
      return "lg:pl-[calc(16rem+1.5rem)]"
    default:
      return "lg:pl-64"
  }
}
