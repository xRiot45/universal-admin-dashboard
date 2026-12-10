import type {
  ModuleId,
  ModuleConfig,
} from "@/composition/registries/module.registry"
import { MODULE_REGISTRY } from "@/composition/registries/module.registry"
import type { AuthUser } from "@/features/auth/types/auth.types"
import { hasAllPermissions } from "@/features/auth/utils/permissions"

export function getAuthorizedQuickActions(
  moduleIds: readonly ModuleId[],
  user: AuthUser | null,
  modules: ModuleConfig[] = MODULE_REGISTRY
): ModuleConfig[] {
  return moduleIds
    .map((moduleId) => modules.find((module) => module.id === moduleId))
    .filter((module): module is ModuleConfig => Boolean(module))
    .filter((module) => module.enabled)
    .filter((module) => hasAllPermissions(user, module.requiredPermissions))
}
