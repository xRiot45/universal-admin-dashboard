import { describe, expect, it } from "vitest"

import { AuthService } from "@/features/auth/services/auth.service"
import { createUsersFixture } from "@/infrastructure/mock/datasets/users.mock"
import { createRolesFixture } from "@/infrastructure/mock/datasets/roles.mock"
import {
  DEMO_ACCOUNTS,
  DEMO_PASSWORD,
} from "@/infrastructure/mock/accounts/demo-accounts"
import { LocalStorageAuthSessionStore } from "@/infrastructure/auth/local-storage-auth-session"
import { MockAuthRepository } from "@/infrastructure/repositories/mock/auth.mock-repository"
import type { StorageLike } from "@/infrastructure/mock/persistence/persistence.types"
import type { Clock } from "@/lib/utils/clock"

const START = "2026-12-08T09:00:00.000Z"
const EIGHT_HOURS = 8 * 60 * 60 * 1000

class MemoryStorage implements StorageLike {
  readonly values = new Map<string, string>()

  getItem(key: string) {
    return this.values.get(key) ?? null
  }

  setItem(key: string, value: string) {
    this.values.set(key, value)
  }

  removeItem(key: string) {
    this.values.delete(key)
  }
}

class MutableClock implements Clock {
  private current = new Date(START)

  now() {
    return new Date(this.current.getTime())
  }

  advance(ms: number) {
    this.current = new Date(this.current.getTime() + ms)
  }
}

function createService(
  storage = new MemoryStorage(),
  clock = new MutableClock()
) {
  return {
    storage,
    clock,
    service: new AuthService(
      new MockAuthRepository(),
      new LocalStorageAuthSessionStore(storage),
      clock
    ),
  }
}

describe("AuthService", () => {
  it("maps every demo account to its user fixture and role", () => {
    const users = createUsersFixture()
    const roles = createRolesFixture()

    expect(DEMO_ACCOUNTS).toHaveLength(5)

    for (const account of DEMO_ACCOUNTS) {
      const user = users.find((item) => item.id === account.userId)
      const role = roles.find((item) => item.id === user?.roleId)

      expect(account.password).toBe(DEMO_PASSWORD)
      expect(user?.email).toBe(account.email)
      expect(role?.key).toBe(account.roleKey)
    }
  })

  it("logs in all demo accounts with role permissions", async () => {
    const { service } = createService()

    for (const account of DEMO_ACCOUNTS) {
      const session = await service.login({
        email: account.email.toUpperCase(),
        password: DEMO_PASSWORD,
      })

      expect(session.user.id).toBe(account.userId)
      expect(session.user.roles).toEqual([account.roleKey])
      expect(session.user.permissions.length).toBeGreaterThan(0)
      expect(session.expiresAt).toBe(
        new Date(Date.parse(START) + EIGHT_HOURS).toISOString()
      )
      expect(JSON.stringify(session)).not.toContain(DEMO_PASSWORD)
    }
  })

  it("rejects unknown emails and wrong passwords with a generic error", async () => {
    const { service } = createService()

    await expect(
      service.login({ email: "missing@example.com", password: DEMO_PASSWORD })
    ).rejects.toMatchObject({
      code: "UNAUTHORIZED",
      message: "Email or password is incorrect.",
    })

    await expect(
      service.login({ email: "alex@example.com", password: "wrong" })
    ).rejects.toMatchObject({
      code: "UNAUTHORIZED",
      message: "Email or password is incorrect.",
    })
  })

  it("restores a valid session and clears it on logout", async () => {
    const { service } = createService()
    const session = await service.login({
      email: "sarah@example.com",
      password: DEMO_PASSWORD,
    })

    expect(service.restore()).toEqual({
      status: "authenticated",
      session,
    })
    expect(service.getSession()).toEqual(session)

    service.logout()

    expect(service.restore()).toEqual({ status: "anonymous" })
    expect(service.getSession()).toBeNull()
  })

  it("expires a session after eight hours and removes it", async () => {
    const { clock, service, storage } = createService()

    await service.login({ email: "guest@example.com", password: DEMO_PASSWORD })
    clock.advance(EIGHT_HOURS)

    expect(service.restore()).toEqual({ status: "expired" })
    expect(storage.values.size).toBe(0)
  })

  it("treats blocked storage reads as an anonymous session", () => {
    const storage = new MemoryStorage()
    storage.getItem = () => {
      throw new Error("blocked")
    }
    const { service } = createService(storage)

    expect(service.restore()).toEqual({ status: "anonymous" })
  })

  it("rejects invalid stored payloads and clears them", () => {
    const storage = new MemoryStorage()
    storage.setItem("uad-auth-session-v1", '{"version":1,"user":{}}')
    const { service } = createService(storage)

    expect(service.restore()).toEqual({ status: "invalid" })
    expect(storage.values.size).toBe(0)
  })

  it("surfaces storage failures during login", async () => {
    const storage = new MemoryStorage()
    storage.setItem = () => {
      throw new Error("quota")
    }
    const { service } = createService(storage)

    await expect(
      service.login({ email: "alex@example.com", password: DEMO_PASSWORD })
    ).rejects.toMatchObject({ code: "STORAGE_ERROR" })
  })
})
