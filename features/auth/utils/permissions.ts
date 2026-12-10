import type { Permission, RoleKey } from "@/features/roles"
import type { AuthUser } from "@/features/auth/types/auth.types"

export function can(user: AuthUser | null, permission: Permission): boolean {
  return user?.permissions.includes(permission) ?? false
}

export function hasRole(user: AuthUser | null, role: RoleKey): boolean {
  return user?.roles.includes(role) ?? false
}

export function hasAnyRole(
  user: AuthUser | null,
  roles: readonly RoleKey[]
): boolean {
  return roles.some((role) => hasRole(user, role))
}

export function hasAllPermissions(
  user: AuthUser | null,
  permissions: readonly Permission[]
): boolean {
  if (!user) {
    return false
  }

  return permissions.every((permission) => can(user, permission))
}
