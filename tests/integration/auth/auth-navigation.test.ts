import { describe, expect, it } from "vitest"

import { getAuthorizedNavigation } from "@/features/auth/utils/authorized-navigation"
import {
  DEMO_ACCOUNTS,
  DEMO_PASSWORD,
} from "@/infrastructure/mock/accounts/demo-accounts"
import { MockAuthRepository } from "@/infrastructure/repositories/mock/auth.mock-repository"

const EXPECTED: Record<string, string[]> = {
  super_admin: [
    "dashboard",
    "users",
    "roles",
    "analytics",
    "reports",
    "files",
    "billing",
    "audit-logs",
    "support",
    "notifications",
    "settings",
  ],
  admin: [
    "dashboard",
    "users",
    "roles",
    "analytics",
    "reports",
    "files",
    "billing",
    "audit-logs",
    "support",
    "notifications",
    "settings",
  ],
  manager: [
    "dashboard",
    "users",
    "roles",
    "analytics",
    "reports",
    "files",
    "support",
    "notifications",
    "settings",
  ],
  staff: [
    "dashboard",
    "users",
    "files",
    "support",
    "notifications",
    "settings",
  ],
  viewer: [
    "dashboard",
    "users",
    "analytics",
    "reports",
    "files",
    "billing",
    "audit-logs",
    "support",
    "notifications",
    "settings",
  ],
}

describe("auth navigation integration", () => {
  it("derives the authorized navigation for every demo account", async () => {
    const repository = new MockAuthRepository()

    for (const account of DEMO_ACCOUNTS) {
      const user = await repository.login(account.email, DEMO_PASSWORD)
      const navigation = getAuthorizedNavigation(user)

      expect(navigation.items.map((item) => item.id)).toEqual(
        EXPECTED[account.roleKey]
      )
      expect(
        navigation.groups.flatMap((group) => group.items.map((item) => item.id))
      ).toEqual(EXPECTED[account.roleKey])
    }
  })
})
