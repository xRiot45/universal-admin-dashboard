import { describe, expect, it } from "vitest"

import type { AuthUser } from "@/features/auth/types/auth.types"
import {
  getAuthGuardRedirect,
  getModuleAccessReason,
  getModuleAccessRedirect,
  isAuthFormPath,
  shouldRedirectFromAuthPage,
} from "@/features/auth/utils/guard-decisions"
import { MODULE_REGISTRY } from "@/composition/registries/module.registry"

const STAFF: AuthUser = {
  id: "usr_0004",
  name: "John Staff",
  email: "john@example.com",
  roles: ["staff"],
  roleLabel: "Staff",
  permissions: ["dashboard.read", "users.read", "settings.read"],
}

describe("guard decisions", () => {
  it("redirects authenticated users away from form pages only", () => {
    expect(shouldRedirectFromAuthPage("authenticated", "/login")).toBe(true)
    expect(shouldRedirectFromAuthPage("authenticated", "/reset-password")).toBe(
      true
    )
    expect(
      shouldRedirectFromAuthPage("authenticated", "/session-expired")
    ).toBe(false)
    expect(shouldRedirectFromAuthPage("anonymous", "/login")).toBe(false)
    expect(isAuthFormPath("/access-denied")).toBe(false)
  })

  it("builds dashboard auth redirects", () => {
    expect(getAuthGuardRedirect("anonymous", "/users")).toBe(
      "/login?next=%2Fusers"
    )
    expect(getAuthGuardRedirect("expired", "/users")).toBe(
      "/session-expired?next=%2Fusers"
    )
    expect(getAuthGuardRedirect("invalid", "/users")).toBe("/unauthorized")
    expect(getAuthGuardRedirect("authenticated", "/users")).toBeNull()
  })

  it("resolves module access reasons", () => {
    const analytics = MODULE_REGISTRY.find((item) => item.id === "analytics")
    const users = MODULE_REGISTRY.find((item) => item.id === "users")

    expect(getModuleAccessReason(STAFF, analytics)).toBe("permission")
    expect(getModuleAccessReason(STAFF, users)).toBeNull()
    expect(getModuleAccessReason(STAFF, undefined)).toBeNull()
    expect(getModuleAccessReason(STAFF, { ...users!, enabled: false })).toBe(
      "disabled"
    )
  })

  it("builds access denied redirects with the requested path", () => {
    expect(getModuleAccessRedirect("/analytics", "permission")).toBe(
      "/access-denied?from=%2Fanalytics"
    )
    expect(getModuleAccessRedirect("/analytics", "disabled")).toBe(
      "/access-denied?from=%2Fanalytics&reason=disabled"
    )
    expect(getModuleAccessRedirect("/missing", "permission")).toBeNull()
    expect(getModuleAccessRedirect("/analytics", null)).toBeNull()
  })
})
