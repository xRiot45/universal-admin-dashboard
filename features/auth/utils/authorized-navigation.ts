import type { AuthUser } from "@/features/auth/types/auth.types"
import { hasAllPermissions } from "@/features/auth/utils/permissions"
import {
  NAVIGATION_GROUPS,
  type NavigationGroup,
  type NavigationItem,
} from "@/composition/registries/navigation.registry"
import {
  MODULE_REGISTRY,
  type ModuleConfig,
} from "@/composition/registries/module.registry"

export type AuthorizedNavigationGroup = {
  group: NavigationGroup
  items: NavigationItem[]
}

export interface AuthorizedNavigation {
  items: NavigationItem[]
  groups: AuthorizedNavigationGroup[]
}

export function getAuthorizedNavigation(
  user: AuthUser | null,
  modules: ModuleConfig[] = MODULE_REGISTRY
): AuthorizedNavigation {
  if (!user) {
    return { items: [], groups: [] }
  }

  const items: NavigationItem[] = modules
    .filter(
      (module) =>
        module.enabled && hasAllPermissions(user, module.requiredPermissions)
    )
    .map((module) => ({
      id: module.id,
      label: module.label,
      href: module.route,
      icon: module.icon,
      group: module.group,
      description: module.description,
      requiredPermissions: module.requiredPermissions,
      enabled: module.enabled,
      phase: module.phase,
    }))

  const groups = NAVIGATION_GROUPS.map((group) => ({
    group,
    items: items.filter((item) => item.group === group.id),
  })).filter((entry) => entry.items.length > 0)

  return { items, groups }
}
