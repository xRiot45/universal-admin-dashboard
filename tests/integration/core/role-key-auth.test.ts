import { describe, expect, it } from "vitest"

import { authUserSchema } from "@/features/auth/schemas/auth-session.schema"
import { hasRole } from "@/features/auth/utils/permissions"
import type { AuthUser } from "@/features/auth/types/auth.types"
import { roleKeySchema } from "@/features/roles/schemas/role.schema"
import { ROLE_KEYS } from "@/features/roles/types/role.types"
import { createRolesFixture } from "@/infrastructure/mock/datasets/roles.mock"

const CUSTOM_USER: AuthUser = {
  id: "usr_0042",
  name: "Custom Role User",
  email: "custom@example.com",
  roles: ["custom_support_agent"],
  roleLabel: "Support Agent",
  permissions: ["users.read"],
}

describe("role key auth coherence", () => {
  it("accepts built-in and custom role keys in the auth session", () => {
    expect(authUserSchema.safeParse(CUSTOM_USER).success).toBe(true)
    expect(
      authUserSchema.safeParse({
        ...CUSTOM_USER,
        roles: ["super_admin"],
        roleLabel: "Super Admin",
      }).success
    ).toBe(true)
  })

  it("recognizes a custom role with hasRole", () => {
    expect(hasRole(CUSTOM_USER, "custom_support_agent")).toBe(true)
    expect(hasRole(CUSTOM_USER, "admin")).toBe(false)
  })

  it("validates custom role keys", () => {
    expect(roleKeySchema.safeParse("custom_support_agent").success).toBe(true)
    expect(roleKeySchema.safeParse("custom_SUPPORT").success).toBe(false)
    expect(roleKeySchema.safeParse("super_admin").success).toBe(true)
  })

  it("keeps every demo fixture role built-in", () => {
    const roles = createRolesFixture()
    const builtIn = new Set<string>(ROLE_KEYS)

    expect(roles).toHaveLength(6)
    expect(roles.every((role) => builtIn.has(role.key))).toBe(true)
  })
})
