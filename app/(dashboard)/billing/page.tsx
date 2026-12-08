import type { Metadata } from "next"

import { ModulePlaceholder } from "@/components/layout/module-placeholder"

export const metadata: Metadata = {
  title: "Billing | Universal Admin Dashboard",
}

export default function BillingPage() {
  return <ModulePlaceholder moduleId="billing" />
}
