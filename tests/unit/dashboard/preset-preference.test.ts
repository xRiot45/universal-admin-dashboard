import { describe, expect, it } from "vitest"

import type { StorageLike } from "@/infrastructure/mock/persistence/persistence.types"
import {
  DASHBOARD_PRESET_STORAGE_KEY,
  clearStoredDashboardPreset,
  readStoredDashboardPreset,
  writeStoredDashboardPreset,
} from "@/features/dashboard/utils/preset-preference"

class MemoryStorage implements StorageLike {
  values = new Map<string, string>()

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

describe("dashboard preset preference", () => {
  it("saves, reads, and clears a valid preset", () => {
    const storage = new MemoryStorage()

    writeStoredDashboardPreset("saas", storage)
    expect(storage.getItem(DASHBOARD_PRESET_STORAGE_KEY)).toBe("saas")
    expect(readStoredDashboardPreset(storage)).toBe("saas")

    clearStoredDashboardPreset(storage)
    expect(readStoredDashboardPreset(storage)).toBeNull()
  })

  it("rejects an invalid preset and removes it", () => {
    const storage = new MemoryStorage()
    storage.setItem(DASHBOARD_PRESET_STORAGE_KEY, "unknown")

    expect(readStoredDashboardPreset(storage)).toBeNull()
    expect(storage.getItem(DASHBOARD_PRESET_STORAGE_KEY)).toBeNull()
  })

  it("does not throw when storage is blocked", () => {
    const storage = new MemoryStorage()
    storage.getItem = () => {
      throw new Error("blocked")
    }
    storage.setItem = () => {
      throw new Error("blocked")
    }
    storage.removeItem = () => {
      throw new Error("blocked")
    }

    expect(readStoredDashboardPreset(storage)).toBeNull()
    expect(() => writeStoredDashboardPreset("crm", storage)).not.toThrow()
    expect(() => clearStoredDashboardPreset(storage)).not.toThrow()
  })
})
