import type { Metadata } from "next"

import { ProfileSettings } from "@/features/profile/components/profile-settings"

export const metadata: Metadata = {
  title: "Profile settings | Universal Admin Dashboard",
}

export default function ProfileSettingsPage() {
  return <ProfileSettings />
}
