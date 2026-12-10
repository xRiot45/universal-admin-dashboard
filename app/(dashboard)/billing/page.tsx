import type { Metadata } from "next"

import { BillingPage } from "@/features/billing"

export const metadata: Metadata = {
  title: "Billing | Universal Admin Dashboard",
}

export default function BillingRoutePage() {
  return <BillingPage />
}
