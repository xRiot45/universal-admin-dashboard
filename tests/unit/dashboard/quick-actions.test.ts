import { describe, expect, it } from "vitest"

import type { AuthUser } from "@/features/auth/types/auth.types"
import { MODULE_REGISTRY } from "@/composition/registries/module.registry"
import { getAuthorizedQuickActions } from "@/features/dashboard/utils/quick-actions"

const MODULES = ["users", "reports", "files", "settings"] as const

function user(permissions: AuthUser["permissions"]): AuthUser {
  return {
    id: "usr_test",
    name: "Test User",
    email: "test@example.com",
    roles: ["staff"],
    roleLabel: "Staff",
    permissions,
  }
}

describe("dashboard quick actions", () => {
  it("keeps every action for super admin permissions", () => {
    const result = getAuthorizedQuickActions(
      MODULES,
      user(["users.read", "reports.read", "files.read", "settings.read"])
    )

    expect(result.map((module) => module.id)).toEqual([
      "users",
      "reports",
      "files",
      "settings",
    ])
  })

  it("filters actions by current permissions", () => {
    const result = getAuthorizedQuickActions(
      MODULES,
      user(["users.read", "files.read", "settings.read"])
    )

    expect(result.map((module) => module.id)).toEqual([
      "users",
      "files",
      "settings",
    ])
  })

  it("filters disabled modules and null users", () => {
    const modules = MODULE_REGISTRY.map((module) =>
      module.id === "users" ? { ...module, enabled: false } : module
    )

    expect(
      getAuthorizedQuickActions(
        MODULES,
        user(["users.read", "reports.read", "files.read", "settings.read"]),
        modules
      ).map((module) => module.id)
    ).toEqual(["reports", "files", "settings"])
    expect(getAuthorizedQuickActions(MODULES, null)).toEqual([])
  })
})
