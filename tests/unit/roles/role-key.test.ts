import { describe, expect, it } from "vitest"

import {
  customRoleKeySchema,
  roleKeySchema,
} from "@/features/roles/schemas/role.schema"
import {
  ensureUniqueRoleKey,
  generateCustomRoleKey,
} from "@/features/roles/utils/role-key"

describe("role key generation", () => {
  it("builds a custom key from the role name", () => {
    expect(generateCustomRoleKey("Support Agent")).toBe("custom_support_agent")
    expect(generateCustomRoleKey("QA & Compliance")).toBe(
      "custom_qa_compliance"
    )
  })

  it("normalizes whitespace, dashes, and repeated separators", () => {
    expect(generateCustomRoleKey("  Billing--Ops  ")).toBe("custom_billing_ops")
    expect(generateCustomRoleKey("Data   Analyst")).toBe("custom_data_analyst")
  })

  it("appends a suffix when the key is already used", () => {
    expect(
      ensureUniqueRoleKey("custom_support_agent", ["custom_support_agent"])
    ).toBe("custom_support_agent_2")
    expect(
      ensureUniqueRoleKey("custom_support_agent", [
        "custom_support_agent",
        "custom_support_agent_2",
      ])
    ).toBe("custom_support_agent_3")
  })

  it("caps the generated key at 64 characters", () => {
    const key = generateCustomRoleKey("A".repeat(120))

    expect(key.length).toBeLessThanOrEqual(64)
    expect(customRoleKeySchema.safeParse(key).success).toBe(true)
  })

  it("keeps built-in keys reserved and custom keys prefixed", () => {
    expect(roleKeySchema.safeParse("super_admin").success).toBe(true)
    expect(customRoleKeySchema.safeParse("admin").success).toBe(false)
    expect(generateCustomRoleKey("Admin")).toBe("custom_admin")
  })

  it("rejects malformed custom keys", () => {
    expect(customRoleKeySchema.safeParse("custom_").success).toBe(false)
    expect(customRoleKeySchema.safeParse("custom_Upper").success).toBe(false)
    expect(customRoleKeySchema.safeParse("custom_two__parts").success).toBe(
      false
    )
    expect(roleKeySchema.safeParse("unknown_role").success).toBe(false)
  })
})
