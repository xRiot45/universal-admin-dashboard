import { describe, expect, it } from "vitest"

import {
  PERMISSION_GROUPS,
  PERMISSION_LABELS,
} from "@/features/roles/config/permission-groups"
import { PERMISSIONS } from "@/features/roles/types/role.types"
import { authUserSchema } from "@/features/auth/schemas/auth-session.schema"
import { createRolesFixture } from "@/infrastructure/mock/datasets/roles.mock"

describe("advanced permissions", () => {
  it("exposes 25 unique permissions with support writes", () => {
    expect(PERMISSIONS).toHaveLength(25)
    expect(new Set(PERMISSIONS).size).toBe(25)
    expect(PERMISSIONS).toContain("support.create")
    expect(PERMISSIONS).toContain("support.update")
    expect(PERMISSION_LABELS["support.create"]).toBe("Create support tickets")
  })

  it("keeps support permissions in one group", () => {
    const support = PERMISSION_GROUPS.find((group) => group.id === "support")

    expect(support?.permissions).toEqual([
      "support.read",
      "support.create",
      "support.update",
    ])
  })

  it("assigns support writes to the documented roles", () => {
    const roles = createRolesFixture()
    const byKey = new Map(roles.map((role) => [role.key, role]))

    for (const key of ["super_admin", "admin", "manager", "staff"] as const) {
      expect(byKey.get(key)?.permissions).toContain("support.create")
      expect(byKey.get(key)?.permissions).toContain("support.update")
    }

    expect(byKey.get("viewer")?.permissions).toContain("support.read")
    expect(byKey.get("viewer")?.permissions).not.toContain("support.create")
    expect(byKey.get("viewer")?.permissions).not.toContain("support.update")
    expect(byKey.get("auditor")?.permissions).not.toContain("support.read")
  })

  it("accepts support permissions in the auth session schema", () => {
    expect(
      authUserSchema.safeParse({
        id: "usr_0001",
        name: "Alex",
        email: "alex@example.com",
        roles: ["super_admin"],
        roleLabel: "Super Admin",
        permissions: ["support.create", "support.update"],
      }).success
    ).toBe(true)
  })
})
