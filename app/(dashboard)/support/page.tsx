import type { Metadata } from "next"

import { ModulePlaceholder } from "@/components/layout/module-placeholder"

export const metadata: Metadata = {
  title: "Support | Universal Admin Dashboard",
}

export default function SupportPage() {
  return <ModulePlaceholder moduleId="support" />
}
