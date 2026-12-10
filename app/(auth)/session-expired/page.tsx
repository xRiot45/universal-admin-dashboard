import type { Metadata } from "next"

import { SessionExpiredView } from "@/features/auth/components/auth-state-views"

export const metadata: Metadata = {
  title: "Session expired | Universal Admin Dashboard",
}

export default function SessionExpiredPage() {
  return <SessionExpiredView />
}
