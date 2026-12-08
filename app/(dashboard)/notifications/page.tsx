import type { Metadata } from "next"

import { ModulePlaceholder } from "@/components/layout/module-placeholder"

export const metadata: Metadata = {
  title: "Notifications | Universal Admin Dashboard",
}

export default function NotificationsPage() {
  return <ModulePlaceholder moduleId="notifications" />
}
