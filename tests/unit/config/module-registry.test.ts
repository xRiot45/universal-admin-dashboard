import { describe, expect, it } from "vitest"

import { PERMISSIONS } from "@/features/roles"
import {
  MODULE_REGISTRY,
  getActiveModule,
  getModuleById,
  getModuleByPath,
} from "@/composition/registries/module.registry"

describe("module registry", () => {
  it("keeps module ids and routes unique", () => {
    expect(new Set(MODULE_REGISTRY.map((item) => item.id)).size).toBe(
      MODULE_REGISTRY.length
    )
    expect(new Set(MODULE_REGISTRY.map((item) => item.route)).size).toBe(
      MODULE_REGISTRY.length
    )
    expect(MODULE_REGISTRY).toHaveLength(11)
  })

  it("uses valid permissions and enables every module", () => {
    for (const item of MODULE_REGISTRY) {
      expect(item.route.startsWith("/")).toBe(true)
      expect(item.enabled).toBe(true)
      expect(item.requiredPermissions.length).toBeGreaterThan(0)

      for (const permission of item.requiredPermissions) {
        expect(PERMISSIONS).toContain(permission)
      }
    }
  })

  it("resolves modules by id, path, and nested path", () => {
    expect(getModuleById("users")?.route).toBe("/users")
    expect(getModuleByPath("/users")?.id).toBe("users")
    expect(getModuleByPath("/users/ada")?.id).toBe("users")
    expect(getModuleByPath("/users-archive")).toBeUndefined()
    expect(getModuleByPath("/missing")).toBeUndefined()
    expect(getActiveModule("/users/ada")?.id).toBe("users")
  })
})
