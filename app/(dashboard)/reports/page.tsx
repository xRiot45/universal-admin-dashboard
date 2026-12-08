import type { Metadata } from "next"

import { ModulePlaceholder } from "@/components/layout/module-placeholder"

export const metadata: Metadata = {
  title: "Reports | Universal Admin Dashboard",
}

export default function ReportsPage() {
  return <ModulePlaceholder moduleId="reports" />
}
