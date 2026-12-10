import type { Metadata } from "next"

import { PermissionRouteGuard } from "@/features/auth/components/permission-route-guard"
import { UserCreatePage } from "@/features/users/components/user-create-page"

export const metadata: Metadata = {
  title: "Create user | Universal Admin Dashboard",
}

export default function NewUserPage() {
  return (
    <PermissionRouteGuard permissions={["users.create"]}>
      <UserCreatePage />
    </PermissionRouteGuard>
  )
}
