import type { ReactNode } from "react"

import type { Permission } from "@/features/roles"
import { usePermissions } from "@/features/auth/hooks/use-permissions"

interface PermissionGateProps {
  permission?: Permission
  permissions?: readonly Permission[]
  requireAll?: boolean
  fallback?: ReactNode
  children: ReactNode
}

export function PermissionGate({
  permission,
  permissions,
  requireAll = true,
  fallback = null,
  children,
}: PermissionGateProps) {
  const { can, hasAllPermissions } = usePermissions()

  let allowed = true

  if (permissions) {
    allowed = requireAll
      ? hasAllPermissions(permissions)
      : permissions.some((item) => can(item))
  } else if (permission) {
    allowed = can(permission)
  }

  return allowed ? children : fallback
}
