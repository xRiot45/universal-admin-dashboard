import type { Metadata } from "next"

import { ReportManagement } from "@/features/reports"

export const metadata: Metadata = {
  title: "Reports | Universal Admin Dashboard",
}

export default function ReportsPage() {
  return <ReportManagement />
}
