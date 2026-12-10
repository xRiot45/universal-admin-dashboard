import { describe, expect, it } from "vitest"

import {
  authSessionSchema,
  authUserSchema,
} from "@/features/auth/schemas/auth-session.schema"

const USER = {
  id: "usr_0001",
  name: "Alex Super Admin",
  email: "alex@example.com",
  roles: ["super_admin"],
  roleLabel: "Super Admin",
  permissions: ["dashboard.read", "users.read"],
}

const SESSION = {
  version: 1,
  user: USER,
  issuedAt: "2026-12-08T09:00:00.000Z",
  expiresAt: "2026-12-08T17:00:00.000Z",
}

describe("auth session schemas", () => {
  it("validates a complete session payload", () => {
    expect(authUserSchema.safeParse(USER).success).toBe(true)
    expect(authSessionSchema.safeParse(SESSION).success).toBe(true)
  })

  it("rejects unknown roles, permissions, and extra credentials", () => {
    expect(
      authUserSchema.safeParse({ ...USER, roles: ["owner"] }).success
    ).toBe(false)
    expect(
      authUserSchema.safeParse({
        ...USER,
        permissions: ["users.superpower"],
      }).success
    ).toBe(false)
    expect(
      authUserSchema.safeParse({ ...USER, password: "demo1234" }).success
    ).toBe(false)
  })

  it("rejects invalid versions and timestamps", () => {
    expect(
      authSessionSchema.safeParse({ ...SESSION, version: 2 }).success
    ).toBe(false)
    expect(
      authSessionSchema.safeParse({ ...SESSION, expiresAt: "tomorrow" }).success
    ).toBe(false)
  })
})
