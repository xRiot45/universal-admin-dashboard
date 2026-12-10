"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"

import { LoadingState } from "@/components/feedback/loading-state"
import { usePermissions } from "@/features/auth"
import type { Permission } from "@/features/roles"

interface PermissionRouteGuardProps {
  permissions: readonly Permission[]
  children: React.ReactNode
}

export function PermissionRouteGuard({
  permissions,
  children,
}: PermissionRouteGuardProps) {
  const { hasAllPermissions } = usePermissions()
  const pathname = usePathname()
  const router = useRouter()
  const allowed = hasAllPermissions(permissions)

  React.useEffect(() => {
    if (!allowed) {
      router.replace(`/access-denied?from=${encodeURIComponent(pathname)}`)
    }
  }, [allowed, pathname, router])

  if (!allowed) {
    return <LoadingState label="Checking permissions" rows={2} />
  }

  return children
}
