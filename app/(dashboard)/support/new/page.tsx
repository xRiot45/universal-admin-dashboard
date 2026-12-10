import type { Metadata } from "next"

import { PermissionRouteGuard } from "@/features/auth/components/permission-route-guard"
import { SupportCreatePage } from "@/features/support"

export const metadata: Metadata = {
  title: "Create support ticket | Universal Admin Dashboard",
}

export default function NewSupportTicketPage() {
  return (
    <PermissionRouteGuard permissions={["support.create"]}>
      <SupportCreatePage />
    </PermissionRouteGuard>
  )
}
