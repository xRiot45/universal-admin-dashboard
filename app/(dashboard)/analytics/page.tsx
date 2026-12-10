import type { Metadata } from "next"

import { AnalyticsOverview } from "@/features/analytics"

export const metadata: Metadata = {
  title: "Analytics | Universal Admin Dashboard",
}

export default function AnalyticsPage() {
  return <AnalyticsOverview />
}
