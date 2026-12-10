import type { AuthStatus, AuthUser } from "@/features/auth/types/auth.types"
import { hasAllPermissions } from "@/features/auth/utils/permissions"
import {
  getModuleByPath,
  type ModuleConfig,
} from "@/composition/registries/module.registry"

const AUTH_FORM_PATHS = new Set([
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/two-factor",
])

export function isAuthFormPath(pathname: string): boolean {
  return AUTH_FORM_PATHS.has(pathname)
}

export function shouldRedirectFromAuthPage(
  status: AuthStatus,
  pathname: string
): boolean {
  return status === "authenticated" && isAuthFormPath(pathname)
}

export function getAuthGuardRedirect(
  status: AuthStatus,
  pathname: string
): string | null {
  if (status === "anonymous") {
    return `/login?next=${encodeURIComponent(pathname)}`
  }

  if (status === "expired") {
    return `/session-expired?next=${encodeURIComponent(pathname)}`
  }

  if (status === "invalid") {
    return "/unauthorized"
  }

  return null
}

export type ModuleAccessReason = "disabled" | "permission" | null

export function getModuleAccessReason(
  user: AuthUser | null,
  moduleConfig: ModuleConfig | undefined
): ModuleAccessReason {
  if (!moduleConfig) {
    return null
  }

  if (!moduleConfig.enabled) {
    return "disabled"
  }

  if (!hasAllPermissions(user, moduleConfig.requiredPermissions)) {
    return "permission"
  }

  return null
}

export function getModuleAccessRedirect(
  pathname: string,
  reason: ModuleAccessReason
): string | null {
  if (!reason || !getModuleByPath(pathname)) {
    return null
  }

  const params = new URLSearchParams({ from: pathname })

  if (reason === "disabled") {
    params.set("reason", "disabled")
  }

  return `/access-denied?${params.toString()}`
}
