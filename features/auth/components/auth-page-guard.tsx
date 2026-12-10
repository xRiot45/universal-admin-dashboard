"use client"

import * as React from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import { AuthLoader } from "@/features/auth/components/auth-loader"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { shouldRedirectFromAuthPage } from "@/features/auth/utils/guard-decisions"
import { getSafeNextPath } from "@/features/auth/utils/safe-next"

export function AuthPageGuard({ children }: { children: React.ReactNode }) {
  const { status } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()
  const next = searchParams.get("next")
  const shouldRedirect = shouldRedirectFromAuthPage(status, pathname)

  React.useEffect(() => {
    if (shouldRedirect) {
      router.replace(getSafeNextPath(next))
    }
  }, [next, router, shouldRedirect])

  if (status === "loading" || shouldRedirect) {
    return <AuthLoader label="Checking your session" />
  }

  return children
}
