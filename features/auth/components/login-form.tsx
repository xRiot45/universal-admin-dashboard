"use client"

import * as React from "react"
import Link from "next/link"
import { LoaderCircleIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AuthField } from "@/features/auth/components/auth-field"
import { AuthFormError } from "@/features/auth/components/auth-form-error"
import { AuthLayout } from "@/features/auth/components/auth-layout"
import { DemoAccountList } from "@/features/auth/components/demo-account-list"
import { PasswordField } from "@/features/auth/components/password-field"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { loginSchema } from "@/features/auth/schemas/auth.schema"
import type { DemoAccount } from "@/infrastructure/mock/accounts/demo-accounts"
import { isAppError } from "@/lib/types/errors"

type FieldErrors = Partial<Record<"email" | "password", string>>

export function LoginForm() {
  const { login } = useAuth()
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [fieldErrors, setFieldErrors] = React.useState<FieldErrors>({})
  const [formError, setFormError] = React.useState("")
  const [pending, setPending] = React.useState(false)

  function fillDemoAccount(account: DemoAccount) {
    setEmail(account.email)
    setPassword(account.password)
    setFieldErrors({})
    setFormError("")
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError("")

    const result = loginSchema.safeParse({ email, password })

    if (!result.success) {
      const errors = result.error.flatten().fieldErrors

      setFieldErrors({
        email: errors.email?.[0],
        password: errors.password?.[0],
      })
      return
    }

    setFieldErrors({})
    setPending(true)

    try {
      await login(result.data)
    } catch (error) {
      setFormError(
        isAppError(error)
          ? error.message
          : "Sign in failed. Try a demo account."
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthLayout
      title="Sign in"
      description="Use a demo account to preview the workspace. The password is the same for every account."
      brandContent={<DemoAccountList onSelect={fillDemoAccount} />}
      footer={
        <p className="text-xs leading-5 text-muted-foreground">
          New here?{" "}
          <Link
            href="/register"
            className="font-medium text-foreground underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
          >
            Preview registration
          </Link>
          .
        </p>
      }
    >
      <DemoAccountList
        variant="compact"
        onSelect={fillDemoAccount}
        className="mb-6 lg:hidden"
      />

      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <AuthField id="email" label="Email" error={fieldErrors.email}>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "email-error" : undefined}
            placeholder="alex@example.com"
            className="h-11 text-base md:text-sm"
          />
        </AuthField>

        <AuthField
          id="password"
          label="Password"
          error={fieldErrors.password}
          hint={
            <Link
              href="/forgot-password"
              className="text-foreground underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
            >
              Forgot password?
            </Link>
          }
        >
          <PasswordField
            id="password"
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={
              fieldErrors.password ? "password-error" : undefined
            }
            placeholder="demo1234"
          />
        </AuthField>

        {formError ? <AuthFormError message={formError} /> : null}

        <Button
          type="submit"
          disabled={pending}
          aria-busy={pending}
          className="h-11 w-full"
        >
          {pending ? (
            <LoaderCircleIcon
              aria-hidden="true"
              className="size-4 animate-spin motion-reduce:animate-none"
            />
          ) : null}
          {pending ? "Signing in" : "Sign in"}
        </Button>
      </form>
    </AuthLayout>
  )
}
