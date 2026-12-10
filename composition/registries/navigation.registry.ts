import type { Permission } from "@/features/roles"
import {
  MODULE_REGISTRY,
  type ModuleGroupId,
  type ModuleIconName,
  type ModuleId,
} from "./module.registry"

export type NavigationGroupId = ModuleGroupId
export type NavigationItemId = ModuleId
export type NavigationIconName = ModuleIconName

export interface NavigationGroup {
  id: NavigationGroupId
  label: string
}

export interface NavigationItem {
  id: NavigationItemId
  label: string
  href: string
  icon: NavigationIconName
  group: NavigationGroupId
  description: string
  requiredPermissions: Permission[]
  enabled: boolean
  phase: 6 | 7 | 8
}

export const NAVIGATION_GROUPS: NavigationGroup[] = [
  { id: "overview", label: "Overview" },
  { id: "manage", label: "Manage" },
  { id: "analyze", label: "Analyze" },
  { id: "operate", label: "Operate" },
  { id: "system", label: "System" },
]

export const NAVIGATION_ITEMS: NavigationItem[] = MODULE_REGISTRY.map(
  (module) => ({
    id: module.id,
    label: module.label,
    href: module.route,
    icon: module.icon,
    group: module.group,
    description: module.description,
    requiredPermissions: module.requiredPermissions,
    enabled: module.enabled,
    phase: module.phase,
  })
)

export function getNavigationItemsByGroup(
  group: NavigationGroupId
): NavigationItem[] {
  return NAVIGATION_ITEMS.filter((item) => item.group === group)
}
