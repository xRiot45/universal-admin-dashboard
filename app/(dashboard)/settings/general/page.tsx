import type { Metadata } from "next"

import { GeneralSettingsForm } from "@/features/settings/components/general-settings-form"

export const metadata: Metadata = {
  title: "General settings | Universal Admin Dashboard",
}

export default function GeneralSettingsPage() {
  return <GeneralSettingsForm />
}
