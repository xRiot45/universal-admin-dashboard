"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  ClockIcon,
  LogOutIcon,
  ShieldAlertIcon,
  ShieldXIcon,
} from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { AuthLayout } from "@/features/auth/components/auth-layout"
import { AuthStatePanel } from "@/features/auth/components/auth-state-panel"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { getSafeNextPath } from "@/features/auth/utils/safe-next"
import { getModuleByPath } from "@/composition/registries/module.registry"
import { cn } from "@/lib/utils"

function loginHref(next: string | null) {
  return next
    ? `/login?next=${encodeURIComponent(getSafeNextPath(next))}`
    : "/login"
}

export function SessionExpiredView() {
  const searchParams = useSearchParams()

  return (
    <AuthLayout
      title="Session expired"
      description="Demo sessions last 8 hours. Sign in again to continue."
    >
      <AuthStatePanel
        icon={ClockIcon}
        title="Your demo session ended"
        description="The saved session is older than 8 hours, so it was removed. Sign in again to return to the workspace."
        tone="warning"
      >
        <Link
          href={loginHref(searchParams.get("next"))}
          className={cn(buttonVariants(), "h-11 w-full")}
        >
          Sign in again
        </Link>
      </AuthStatePanel>
    </AuthLayout>
  )
}

export function UnauthorizedView() {
  return (
    <AuthLayout
      title="Session unavailable"
      description="The saved session could not be read. Sign in again."
    >
      <AuthStatePanel
        icon={ShieldAlertIcon}
        title="We could not restore this session"
        description="The stored demo session did not match the expected format, so it was removed. No account data was exposed."
        tone="destructive"
      >
        <Link href="/login" className={cn(buttonVariants(), "h-11 w-full")}>
          Sign in
        </Link>
      </AuthStatePanel>
    </AuthLayout>
  )
}

export function AccessDeniedView() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const from = searchParams.get("from")
  const moduleConfig = from ? getModuleByPath(from) : undefined
  const disabled = searchParams.get("reason") === "disabled"
  const moduleLabel = moduleConfig?.label ?? "this page"

  function handleSignOut() {
    logout()
    router.replace("/login")
  }

  return (
    <AuthLayout
      title="Access denied"
      description={`${moduleLabel} is not available to this role.`}
    >
      <AuthStatePanel
        icon={disabled ? ShieldXIcon : ShieldAlertIcon}
        title={
          disabled
            ? "This module is turned off"
            : "Your role cannot open this page"
        }
        description={
          disabled
            ? `${moduleLabel} is disabled in this workspace. An administrator can enable it again.`
            : `${moduleLabel} needs a permission your role does not have. The sidebar hides pages your role cannot use.`
        }
        tone="warning"
      >
        <div className="grid gap-2 sm:grid-cols-2">
          <Link
            href="/dashboard"
            className={cn(buttonVariants(), "h-11 w-full")}
          >
            Back to dashboard
          </Link>
          <Button
            type="button"
            variant="outline"
            onClick={handleSignOut}
            className="h-11 w-full"
          >
            <LogOutIcon aria-hidden="true" className="size-4" />
            Sign out{user ? ` as ${user.name.split(" ")[0]}` : ""}
          </Button>
        </div>
      </AuthStatePanel>
    </AuthLayout>
  )
}
