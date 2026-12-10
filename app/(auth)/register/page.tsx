import type { Metadata } from "next"

import { RegisterForm } from "@/features/auth/components/register-form"

export const metadata: Metadata = {
  title: "Create an account | Universal Admin Dashboard",
}

export default function RegisterPage() {
  return <RegisterForm />
}
