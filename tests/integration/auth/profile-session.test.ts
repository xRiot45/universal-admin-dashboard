import { describe, expect, it } from "vitest"

import { AuthService } from "@/features/auth/services/auth.service"
import type { AuthSessionStore } from "@/features/auth/repositories/auth-session.store"
import type { AuthSession } from "@/features/auth/types/auth.types"
import { createAppContainer } from "@/composition/container"
import { MockAuthRepository } from "@/infrastructure/repositories/mock/auth.mock-repository"
import { fixedClock } from "@/lib/utils/clock"

class MemorySessionStore implements AuthSessionStore {
  session: AuthSession | null = null

  load() {
    return this.session
      ? ({ status: "valid", session: this.session } as const)
      : ({ status: "empty" } as const)
  }

  save(session: AuthSession): void {
    this.session = session
  }

  clear(): void {
    this.session = null
  }
}

function createApp() {
  const container = createAppContainer({
    dataSource: "mock",
    persistenceMode: "memory",
    clock: fixedClock("2026-12-10T09:00:00.000Z"),
  })
  const store = new MemorySessionStore()
  const authService = new AuthService(
    new MockAuthRepository(),
    store,
    fixedClock("2026-12-10T09:00:00.000Z")
  )

  return { container, store, authService }
}

describe("profile and session sync", () => {
  it("updates the profile and builds a matching AuthUser", async () => {
    const { container } = createApp()

    const result = await container.services.profile.updateProfile("usr_0001", {
      name: "Alex Updated",
      email: "alex.updated@example.com",
      avatar: "https://example.com/alex.png",
    })

    expect(result.user.name).toBe("Alex Updated")
    expect(result.authUser).toMatchObject({
      id: "usr_0001",
      name: "Alex Updated",
      email: "alex.updated@example.com",
      avatar: "https://example.com/alex.png",
      roles: ["super_admin"],
      roleLabel: "Super Admin",
    })
    expect(result.authUser.permissions).toContain("users.delete")
  })

  it("persists a new session user without changing expiry", async () => {
    const { authService, store } = createApp()
    const session = await authService.login({
      email: "alex@example.com",
      password: "demo1234",
    })
    const updated = authService.updateSessionUser({
      ...session.user,
      name: "Alex Updated",
    })

    expect(updated.issuedAt).toBe(session.issuedAt)
    expect(updated.expiresAt).toBe(session.expiresAt)
    expect(updated.user.name).toBe("Alex Updated")
    expect(store.session?.user.name).toBe("Alex Updated")
  })

  it("throws when there is no active session", () => {
    const { authService } = createApp()

    expect(() =>
      authService.updateSessionUser({
        id: "usr_0001",
        name: "No Session",
        email: "alex@example.com",
        roles: ["super_admin"],
        roleLabel: "Super Admin",
        permissions: ["users.read"],
      })
    ).toThrow()
  })

  it("keeps the demo login fixed after a profile edit", async () => {
    const { container } = createApp()
    const repository = new MockAuthRepository()

    await container.services.profile.updateProfile("usr_0001", {
      name: "Alex Updated",
      email: "alex.updated@example.com",
      avatar: null,
    })

    const demo = await repository.login("alex@example.com", "demo1234")
    expect(demo.email).toBe("alex@example.com")
    expect(demo.roles).toEqual(["super_admin"])

    await expect(
      repository.login("alex.updated@example.com", "demo1234")
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" })
  })

  it("protects demo users from deletion", async () => {
    const { container } = createApp()

    await expect(
      container.services.users.delete("usr_0001")
    ).rejects.toMatchObject({
      code: "CONFLICT",
      details: { reason: "demo_account" },
    })
  })

  it("removes an avatar when the profile sends null", async () => {
    const { container } = createApp()

    await container.services.profile.updateProfile("usr_0002", {
      name: "Adam Admin",
      email: "adam@example.com",
      avatar: "https://example.com/adam.png",
    })
    const result = await container.services.profile.updateProfile("usr_0002", {
      name: "Adam Admin",
      email: "adam@example.com",
      avatar: null,
    })

    expect(result.user.avatar).toBeUndefined()
    expect(result.authUser.avatar).toBeUndefined()
  })
})
