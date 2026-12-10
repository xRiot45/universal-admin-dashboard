"use client"

import * as React from "react"
import Link from "next/link"
import { MailCheckIcon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AuthField } from "@/features/auth/components/auth-field"
import { AuthLayout } from "@/features/auth/components/auth-layout"
import { AuthStatePanel } from "@/features/auth/components/auth-state-panel"
import { verifyEmailSchema } from "@/features/auth/schemas/auth.schema"
import { cn } from "@/lib/utils"

export function VerifyEmailForm() {
  const [code, setCode] = React.useState("")
  const [error, setError] = React.useState("")
  const [submitted, setSubmitted] = React.useState(false)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const result = verifyEmailSchema.safeParse({ code })

    if (!result.success) {
      setError(
        result.error.flatten().fieldErrors.code?.[0] ??
          "Enter the 6-digit code."
      )
      return
    }

    setError("")
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <AuthLayout
        title="Verify your email"
        description="The verification is simulated. This demo sends no email."
      >
        <AuthStatePanel
          icon={MailCheckIcon}
          title="Email verified in this demo"
          description="The code passed local validation. No message was sent, no address was checked, and no session was changed."
          tone="success"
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
      title="Verify your email"
      description="Enter any six digits to preview the step. This demo sends and checks no email."
      footer={
        <p className="text-xs text-muted-foreground">
          Wrong page?{" "}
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
        <AuthField
          id="code"
          label="Verification code"
          error={error}
          hint="6 digits"
        >
          <Input
            id="code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(event) =>
              setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
            }
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "code-error" : undefined}
            placeholder="000000"
            className="h-11 font-mono text-base tracking-[0.3em] md:text-sm"
          />
        </AuthField>

        <Button type="submit" className="h-11 w-full">
          Verify email
        </Button>
      </form>
    </AuthLayout>
  )
}
