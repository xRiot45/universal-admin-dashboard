import type { Metadata } from "next"

import { ModulePlaceholder } from "@/components/layout/module-placeholder"

export const metadata: Metadata = {
  title: "Settings | Universal Admin Dashboard",
}

export default function SettingsPage() {
  return <ModulePlaceholder moduleId="settings" />
}
