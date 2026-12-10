"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"

import { AuthLoader } from "@/features/auth/components/auth-loader"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { getAuthGuardRedirect } from "@/features/auth/utils/guard-decisions"

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { status } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  const redirect = getAuthGuardRedirect(status, pathname)

  React.useEffect(() => {
    if (redirect) {
      router.replace(redirect)
    }
  }, [redirect, router])

  if (status !== "authenticated") {
    return <AuthLoader label="Checking your session" />
  }

  return children
}
