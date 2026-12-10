import { describe, expect, it } from "vitest"

import {
  PERMISSION_GROUPS,
  PERMISSION_LABELS,
} from "@/features/roles/config/permission-groups"
import { PERMISSIONS } from "@/features/roles/types/role.types"

describe("permission groups", () => {
  it("places every permission in exactly one group", () => {
    const grouped = PERMISSION_GROUPS.flatMap((group) => group.permissions)

    expect(grouped).toHaveLength(PERMISSIONS.length)
    expect(new Set(grouped).size).toBe(PERMISSIONS.length)
    expect([...grouped].sort()).toEqual([...PERMISSIONS].sort())
  })

  it("provides a human label for every permission", () => {
    for (const permission of PERMISSIONS) {
      expect(PERMISSION_LABELS[permission]).toBeTypeOf("string")
      expect(PERMISSION_LABELS[permission].length).toBeGreaterThan(0)
    }
  })

  it("keeps group ids and permissions non-empty", () => {
    const ids = PERMISSION_GROUPS.map((group) => group.id)

    expect(new Set(ids).size).toBe(ids.length)

    for (const group of PERMISSION_GROUPS) {
      expect(group.label.length).toBeGreaterThan(0)
      expect(group.permissions.length).toBeGreaterThan(0)
    }
  })
})
