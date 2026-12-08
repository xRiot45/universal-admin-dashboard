import { describe, expect, it } from "vitest"

import { DEFAULT_APPEARANCE } from "@/lib/config/theme"
import {
  clearAppearance,
  isAppearanceConfig,
  loadAppearance,
  parseStoredAppearance,
  saveAppearance,
  serializeAppearance,
  type StorageLike,
} from "@/lib/utils/theme-storage"

function createStorage(): StorageLike {
  const values = new Map<string, string>()

  return {
    getItem(key) {
      return values.get(key) ?? null
    },
    setItem(key, value) {
      values.set(key, value)
    },
    removeItem(key) {
      values.delete(key)
    },
  }
}

describe("theme storage", () => {
  it("round-trips a valid appearance", () => {
    const storage = createStorage()
    const config = {
      ...DEFAULT_APPEARANCE,
      preset: "modern-blue" as const,
      accentColor: "#2563eb",
      density: "comfortable" as const,
    }

    expect(saveAppearance(config, storage)).toBe(true)
    expect(loadAppearance(storage)).toEqual(config)
  })

  it("falls back on a corrupt payload", () => {
    expect(parseStoredAppearance("{")).toBeNull()
    expect(parseStoredAppearance(null)).toBeNull()
  })

  it("rejects a future storage version", () => {
    const raw = JSON.stringify({
      version: 2,
      config: DEFAULT_APPEARANCE,
    })

    expect(parseStoredAppearance(raw)).toBeNull()
  })

  it("rejects incomplete config", () => {
    expect(isAppearanceConfig({ preset: "default" })).toBe(false)
    expect(
      isAppearanceConfig({
        ...DEFAULT_APPEARANCE,
        accentColor: "not-a-hex",
      })
    ).toBe(false)
  })

  it("clears the stored appearance", () => {
    const storage = createStorage()

    saveAppearance(DEFAULT_APPEARANCE, storage)
    expect(clearAppearance(storage)).toBe(true)
    expect(storage.getItem("uad-appearance-v1")).toBeNull()
  })

  it("serializes a versioned payload", () => {
    const parsed = JSON.parse(serializeAppearance(DEFAULT_APPEARANCE)) as {
      version: number
      config: unknown
    }

    expect(parsed.version).toBe(1)
    expect(parsed.config).toEqual(DEFAULT_APPEARANCE)
  })
})
