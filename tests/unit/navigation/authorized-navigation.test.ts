import { describe, expect, it } from "vitest"

import type { AuthUser } from "@/features/auth/types/auth.types"
import { getAuthorizedNavigation } from "@/features/auth/utils/authorized-navigation"
import { MODULE_REGISTRY } from "@/composition/registries/module.registry"
import { createRolesFixture } from "@/infrastructure/mock/datasets/roles.mock"

function userFor(roleKey: string): AuthUser {
  const role = createRolesFixture().find((item) => item.key === roleKey)

  if (!role) {
    throw new Error(`Missing role ${roleKey}`)
  }

  return {
    id: `usr_${roleKey}`,
    name: role.name,
    email: `${roleKey}@example.com`,
    roles: [role.key],
    roleLabel: role.name,
    permissions: role.permissions,
  }
}

function ids(user: AuthUser | null) {
  return getAuthorizedNavigation(user).items.map((item) => item.id)
}

describe("authorized navigation", () => {
  it("returns no items for anonymous users", () => {
    expect(ids(null)).toEqual([])
  })

  it("shows every module to super admins", () => {
    expect(ids(userFor("super_admin"))).toHaveLength(11)
  })

  it("filters modules by role permission", () => {
    const staff = ids(userFor("staff"))
    expect(staff).toContain("dashboard")
    expect(staff).toContain("files")
    expect(staff).not.toContain("analytics")
    expect(staff).not.toContain("billing")

    const viewer = ids(userFor("viewer"))
    expect(viewer).toContain("analytics")
    expect(viewer).toContain("settings")
    expect(viewer).not.toContain("roles")

    const auditor = ids(userFor("auditor"))
    expect(auditor).toEqual([
      "dashboard",
      "users",
      "reports",
      "audit-logs",
      "settings",
    ])
  })

  it("filters disabled modules", () => {
    const modules = MODULE_REGISTRY.map((item) =>
      item.id === "billing" ? { ...item, enabled: false } : item
    )

    expect(
      getAuthorizedNavigation(userFor("super_admin"), modules).items.map(
        (item) => item.id
      )
    ).not.toContain("billing")
  })
})
