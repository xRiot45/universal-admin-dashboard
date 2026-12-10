"use client"

import * as React from "react"
import Link from "next/link"
import { CheckCircle2Icon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { AuthField } from "@/features/auth/components/auth-field"
import { AuthLayout } from "@/features/auth/components/auth-layout"
import { AuthStatePanel } from "@/features/auth/components/auth-state-panel"
import { PasswordField } from "@/features/auth/components/password-field"
import { resetPasswordSchema } from "@/features/auth/schemas/auth.schema"
import { cn } from "@/lib/utils"

type FieldErrors = Partial<Record<"password" | "confirmPassword", string>>

export function ResetPasswordForm() {
  const [password, setPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")
  const [fieldErrors, setFieldErrors] = React.useState<FieldErrors>({})
  const [submitted, setSubmitted] = React.useState(false)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const result = resetPasswordSchema.safeParse({
      password,
      confirmPassword,
    })

    if (!result.success) {
      const errors = result.error.flatten().fieldErrors

      setFieldErrors({
        password: errors.password?.[0],
        confirmPassword: errors.confirmPassword?.[0],
      })
      return
    }

    setFieldErrors({})
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <AuthLayout
        title="Choose a new password"
        description="The reset is simulated. Demo passwords do not change."
      >
        <AuthStatePanel
          icon={CheckCircle2Icon}
          title="Password reset simulated"
          description="Nothing changed. Every demo account still uses demo1234, and this demo saved no new password."
          tone="success"
        >
          <Link href="/login" className={cn(buttonVariants(), "h-11 w-full")}>
            Sign in with demo password
          </Link>
        </AuthStatePanel>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Choose a new password"
      description="Preview the reset form. The demo password stays demo1234."
      footer={
        <p className="text-xs text-muted-foreground">
          Changed your mind?{" "}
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
          id="password"
          label="New password"
          error={fieldErrors.password}
        >
          <PasswordField
            id="password"
            name="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={
              fieldErrors.password ? "password-error" : undefined
            }
            placeholder="At least 8 characters"
          />
        </AuthField>

        <AuthField
          id="confirmPassword"
          label="Confirm password"
          error={fieldErrors.confirmPassword}
        >
          <PasswordField
            id="confirmPassword"
            name="confirmPassword"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            aria-invalid={Boolean(fieldErrors.confirmPassword)}
            aria-describedby={
              fieldErrors.confirmPassword ? "confirmPassword-error" : undefined
            }
            placeholder="Repeat the password"
          />
        </AuthField>

        <Button type="submit" className="h-11 w-full">
          Preview reset
        </Button>
      </form>
    </AuthLayout>
  )
}
