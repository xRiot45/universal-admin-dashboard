import type { Metadata } from "next"

import { RoleManagement } from "@/features/roles/components/role-management"

export const metadata: Metadata = {
  title: "Roles | Universal Admin Dashboard",
}

export default function RolesPage() {
  return <RoleManagement />
}
