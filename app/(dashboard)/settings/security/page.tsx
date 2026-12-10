import type { Metadata } from "next"

import { SecuritySettingsForm } from "@/features/settings/components/security-settings-form"

export const metadata: Metadata = {
  title: "Security settings | Universal Admin Dashboard",
}

export default function SecuritySettingsPage() {
  return <SecuritySettingsForm />
}
