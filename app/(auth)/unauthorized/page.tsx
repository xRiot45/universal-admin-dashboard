import type { Metadata } from "next"

import { UnauthorizedView } from "@/features/auth/components/auth-state-views"

export const metadata: Metadata = {
  title: "Session unavailable | Universal Admin Dashboard",
}

export default function UnauthorizedPage() {
  return <UnauthorizedView />
}
