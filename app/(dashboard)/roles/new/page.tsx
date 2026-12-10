import type { Metadata } from "next"

import { PermissionRouteGuard } from "@/features/auth/components/permission-route-guard"
import { RoleCreatePage } from "@/features/roles/components/role-create-page"

export const metadata: Metadata = {
  title: "Create role | Universal Admin Dashboard",
}

export default function NewRolePage() {
  return (
    <PermissionRouteGuard permissions={["roles.create"]}>
      <RoleCreatePage />
    </PermissionRouteGuard>
  )
}
