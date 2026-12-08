import type { Metadata } from "next"

import { ModulePlaceholder } from "@/components/layout/module-placeholder"

export const metadata: Metadata = {
  title: "Roles | Universal Admin Dashboard",
}

export default function RolesPage() {
  return <ModulePlaceholder moduleId="roles" />
}
