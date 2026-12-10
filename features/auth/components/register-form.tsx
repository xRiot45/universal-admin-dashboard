"use client"

import * as React from "react"
import Link from "next/link"
import { UserPlusIcon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AuthField } from "@/features/auth/components/auth-field"
import { AuthLayout } from "@/features/auth/components/auth-layout"
import { AuthStatePanel } from "@/features/auth/components/auth-state-panel"
import { PasswordField } from "@/features/auth/components/password-field"
import { registerSchema } from "@/features/auth/schemas/auth.schema"
import { cn } from "@/lib/utils"

type FieldErrors = Partial<
  Record<"name" | "email" | "password" | "confirmPassword", string>
>

export function RegisterForm() {
  const [values, setValues] = React.useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  })
  const [fieldErrors, setFieldErrors] = React.useState<FieldErrors>({})
  const [submitted, setSubmitted] = React.useState(false)

  function update(field: keyof typeof values, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const result = registerSchema.safeParse(values)

    if (!result.success) {
      const errors = result.error.flatten().fieldErrors

      setFieldErrors({
        name: errors.name?.[0],
        email: errors.email?.[0],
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
        title="Create an account"
        description="Registration is disabled in this demo. No account was created."
        footer={
          <p className="text-xs text-muted-foreground">
            Already have a demo account?{" "}
            <Link
              href="/login"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Sign in
            </Link>
            .
          </p>
        }
      >
        <AuthStatePanel
          icon={UserPlusIcon}
          title="Registration is off in this demo"
          description="Use one of the five demo accounts to explore the workspace. This form did not create an account and did not send any email."
          tone="warning"
        >
          <Link
            href="/login"
            className={cn(
              buttonVariants({ variant: "default" }),
              "h-11 w-full"
            )}
          >
            Go to sign in
          </Link>
        </AuthStatePanel>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Create an account"
      description="The form works, but registration is disabled. Nothing is saved or sent."
      footer={
        <p className="text-xs text-muted-foreground">
          Already have a demo account?{" "}
          <Link
            href="/login"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
          .
        </p>
      }
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <AuthField id="name" label="Name" error={fieldErrors.name}>
          <Input
            id="name"
            name="name"
            autoComplete="name"
            value={values.name}
            onChange={(event) => update("name", event.target.value)}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? "name-error" : undefined}
            placeholder="Alex"
            className="h-11 text-base md:text-sm"
          />
        </AuthField>

        <AuthField id="email" label="Email" error={fieldErrors.email}>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(event) => update("email", event.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "email-error" : undefined}
            placeholder="alex@example.com"
            className="h-11 text-base md:text-sm"
          />
        </AuthField>

        <AuthField id="password" label="Password" error={fieldErrors.password}>
          <PasswordField
            id="password"
            name="password"
            autoComplete="new-password"
            value={values.password}
            onChange={(event) => update("password", event.target.value)}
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
            value={values.confirmPassword}
            onChange={(event) => update("confirmPassword", event.target.value)}
            aria-invalid={Boolean(fieldErrors.confirmPassword)}
            aria-describedby={
              fieldErrors.confirmPassword ? "confirmPassword-error" : undefined
            }
            placeholder="Repeat the password"
          />
        </AuthField>

        <Button type="submit" className="h-11 w-full">
          Preview registration
        </Button>
      </form>
    </AuthLayout>
  )
}
