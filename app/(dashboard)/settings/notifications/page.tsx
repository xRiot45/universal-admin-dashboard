import type { Metadata } from "next"

import { WorkspaceNotificationSettingsForm } from "@/features/settings/components/workspace-notification-settings-form"

export const metadata: Metadata = {
  title: "Notification settings | Universal Admin Dashboard",
}

export default function NotificationSettingsPage() {
  return <WorkspaceNotificationSettingsForm />
}
