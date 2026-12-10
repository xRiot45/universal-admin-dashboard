import type { Metadata } from "next"

import { TwoFactorForm } from "@/features/auth/components/two-factor-form"

export const metadata: Metadata = {
  title: "Two-factor check | Universal Admin Dashboard",
}

export default function TwoFactorPage() {
  return <TwoFactorForm />
}
