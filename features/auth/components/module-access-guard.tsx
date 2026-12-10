"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"

import { AuthLoader } from "@/features/auth/components/auth-loader"
import { useAuth } from "@/features/auth/hooks/use-auth"
import {
  getModuleAccessReason,
  getModuleAccessRedirect,
} from "@/features/auth/utils/guard-decisions"
import { getModuleByPath } from "@/composition/registries/module.registry"

export function ModuleAccessGuard({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  const moduleConfig = getModuleByPath(pathname)
  const reason = getModuleAccessReason(user, moduleConfig)
  const redirect = getModuleAccessRedirect(pathname, reason)

  React.useEffect(() => {
    if (redirect) {
      router.replace(redirect)
    }
  }, [redirect, router])

  if (reason) {
    return <AuthLoader label="Checking module access" />
  }

  return children
}
