"use client"

import * as React from "react"
import Link from "next/link"
import { MailIcon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AuthField } from "@/features/auth/components/auth-field"
import { AuthLayout } from "@/features/auth/components/auth-layout"
import { AuthStatePanel } from "@/features/auth/components/auth-state-panel"
import { forgotPasswordSchema } from "@/features/auth/schemas/auth.schema"
import { cn } from "@/lib/utils"

export function ForgotPasswordForm() {
  const [email, setEmail] = React.useState("")
  const [error, setError] = React.useState("")
  const [submitted, setSubmitted] = React.useState(false)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const result = forgotPasswordSchema.safeParse({ email })

    if (!result.success) {
      setError(
        result.error.flatten().fieldErrors.email?.[0] ?? "Enter a valid email."
      )
      return
    }

    setError("")
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <AuthLayout
        title="Forgot password"
        description="The reset flow is simulated. This demo has no mail service."
      >
        <AuthStatePanel
          icon={MailIcon}
          title="No reset email was sent"
          description="This demo does not send email. Use a demo account and the shared password to sign in."
          tone="warning"
        >
          <Link href="/login" className={cn(buttonVariants(), "h-11 w-full")}>
            Back to sign in
          </Link>
        </AuthStatePanel>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Forgot password"
      description="Enter an email to preview the request. No message is sent and no password changes."
      footer={
        <p className="text-xs text-muted-foreground">
          Remembered it?{" "}
          <Link
            href="/login"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Back to sign in
          </Link>
          .
        </p>
      }
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <AuthField id="email" label="Email" error={error}>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "email-error" : undefined}
            placeholder="alex@example.com"
            className="h-11 text-base md:text-sm"
          />
        </AuthField>

        <Button type="submit" className="h-11 w-full">
          Preview reset request
        </Button>
      </form>
    </AuthLayout>
  )
}
