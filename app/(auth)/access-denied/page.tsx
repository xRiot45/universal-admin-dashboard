import type { Metadata } from "next"

import { AccessDeniedView } from "@/features/auth/components/auth-state-views"

export const metadata: Metadata = {
  title: "Access denied | Universal Admin Dashboard",
}

export default function AccessDeniedPage() {
  return <AccessDeniedView />
}
