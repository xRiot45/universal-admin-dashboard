import type { Metadata } from "next"

import { LoginForm } from "@/features/auth/components/login-form"

export const metadata: Metadata = {
  title: "Sign in | Universal Admin Dashboard",
}

export default function LoginPage() {
  return <LoginForm />
}
