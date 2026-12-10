import { describe, expect, it } from "vitest"

import type { AuthUser } from "@/features/auth/types/auth.types"
import {
  can,
  hasAllPermissions,
  hasAnyRole,
  hasRole,
} from "@/features/auth/utils/permissions"

const USER: AuthUser = {
  id: "usr_0004",
  name: "John Staff",
  email: "john@example.com",
  roles: ["staff"],
  roleLabel: "Staff",
  permissions: ["dashboard.read", "files.read", "files.upload"],
}

describe("permission helpers", () => {
  it("returns false for anonymous users", () => {
    expect(can(null, "dashboard.read")).toBe(false)
    expect(hasRole(null, "staff")).toBe(false)
    expect(hasAnyRole(null, ["staff"])).toBe(false)
    expect(hasAllPermissions(null, [])).toBe(false)
  })

  it("checks single permissions and roles", () => {
    expect(can(USER, "files.upload")).toBe(true)
    expect(can(USER, "billing.read")).toBe(false)
    expect(hasRole(USER, "staff")).toBe(true)
    expect(hasRole(USER, "admin")).toBe(false)
    expect(hasAnyRole(USER, ["admin", "staff"])).toBe(true)
    expect(hasAnyRole(USER, ["admin", "viewer"])).toBe(false)
  })

  it("requires every permission for authorized access", () => {
    expect(hasAllPermissions(USER, ["dashboard.read", "files.upload"])).toBe(
      true
    )
    expect(hasAllPermissions(USER, ["dashboard.read", "billing.read"])).toBe(
      false
    )
    expect(hasAllPermissions(USER, [])).toBe(true)
  })
})
