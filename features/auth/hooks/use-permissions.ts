import type { Permission, RoleKey } from "@/features/roles"
import { useAuth } from "@/features/auth/hooks/use-auth"
import {
  can,
  hasAllPermissions,
  hasAnyRole,
  hasRole,
} from "@/features/auth/utils/permissions"

export function usePermissions() {
  const { user } = useAuth()

  return {
    can: (permission: Permission) => can(user, permission),
    hasRole: (role: RoleKey) => hasRole(user, role),
    hasAnyRole: (roles: readonly RoleKey[]) => hasAnyRole(user, roles),
    hasAllPermissions: (permissions: readonly Permission[]) =>
      hasAllPermissions(user, permissions),
  }
}
