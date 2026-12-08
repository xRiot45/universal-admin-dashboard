import type { Metadata } from "next"

import { ModulePlaceholder } from "@/components/layout/module-placeholder"

export const metadata: Metadata = {
  title: "Analytics | Universal Admin Dashboard",
}

export default function AnalyticsPage() {
  return <ModulePlaceholder moduleId="analytics" />
}
