import type { Metadata } from "next"
import { Suspense } from "react"

import { DashboardOverview } from "@/features/dashboard/components/dashboard-overview"
import { DashboardSkeleton } from "@/features/dashboard/components/dashboard-skeleton"

export const metadata: Metadata = {
  title: "Dashboard | Universal Admin Dashboard",
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardOverview />
    </Suspense>
  )
}
