"use client"

import * as React from "react"
import Link from "next/link"
import { ShieldCheckIcon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AuthField } from "@/features/auth/components/auth-field"
import { AuthLayout } from "@/features/auth/components/auth-layout"
import { AuthStatePanel } from "@/features/auth/components/auth-state-panel"
import { twoFactorSchema } from "@/features/auth/schemas/auth.schema"
import { cn } from "@/lib/utils"

const DEMO_CODE = "123456"

export function TwoFactorForm() {
  const [code, setCode] = React.useState("")
  const [error, setError] = React.useState("")
  const [submitted, setSubmitted] = React.useState(false)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const result = twoFactorSchema.safeParse({ code })

    if (!result.success) {
      setError(
        result.error.flatten().fieldErrors.code?.[0] ??
          "Enter the 6-digit code."
      )
      return
    }

    if (result.data.code !== DEMO_CODE) {
      setError("That code does not match. Use 123456 for this demo.")
      return
    }

    setError("")
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <AuthLayout
        title="Two-factor check"
        description="The code passed the local demo check. Your session did not change."
      >
        <AuthStatePanel
          icon={ShieldCheckIcon}
          title="Code accepted"
          description="This is a visual demo of the second step. It did not create a session, change a password, or contact a security service."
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
      title="Two-factor check"
      description="Preview the second step of sign in. Use the code shown below."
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
          label="Authentication code"
          error={error}
          hint={<span className="font-mono">{DEMO_CODE}</span>}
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
          Check code
        </Button>
      </form>
    </AuthLayout>
  )
}
