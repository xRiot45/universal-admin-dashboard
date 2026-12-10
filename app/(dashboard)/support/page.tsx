import type { Metadata } from "next"

import { SupportCenter } from "@/features/support"

export const metadata: Metadata = {
  title: "Support | Universal Admin Dashboard",
}

export default function SupportPage() {
  return <SupportCenter />
}
