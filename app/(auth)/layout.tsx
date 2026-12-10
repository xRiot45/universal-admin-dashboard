import { Suspense } from "react"

import { AuthLoader } from "@/features/auth/components/auth-loader"
import { AuthPageGuard } from "@/features/auth/components/auth-page-guard"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <Suspense fallback={<AuthLoader label="Checking your session" />}>
      <AuthPageGuard>{children}</AuthPageGuard>
    </Suspense>
  )
}
