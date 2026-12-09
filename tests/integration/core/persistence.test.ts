import { describe, expect, it } from "vitest"

import { createInitialMockSnapshot } from "@/infrastructure/mock/fixtures"
import { LocalStoragePersistenceAdapter } from "@/infrastructure/mock/persistence/local-storage-persistence"
import type { StorageLike } from "@/infrastructure/mock/persistence/persistence.types"
import { serializeStoredSnapshot } from "@/infrastructure/mock/persistence/snapshot.schema"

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

describe("local storage persistence", () => {
  it("round-trips a valid snapshot", () => {
    const storage = createStorage()
    const adapter = new LocalStoragePersistenceAdapter(storage)
    const snapshot = createInitialMockSnapshot()

    adapter.save(snapshot)

    const loaded = adapter.load()

    expect(loaded?.users).toHaveLength(snapshot.users.length)
    expect(loaded?.sequences).toEqual(snapshot.sequences)
  })

  it("clears corrupt payloads", () => {
    const storage = createStorage()
    const adapter = new LocalStoragePersistenceAdapter(storage)

    storage.setItem("uad-mock-v1", "{not-json")

    expect(adapter.load()).toBeNull()
    expect(storage.getItem("uad-mock-v1")).toBeNull()
  })

  it("rejects snapshots with broken references", () => {
    const storage = createStorage()
    const adapter = new LocalStoragePersistenceAdapter(storage)
    const snapshot = createInitialMockSnapshot()
    snapshot.users[0] = { ...snapshot.users[0]!, roleId: "role_missing" }

    storage.setItem("uad-mock-v1", serializeStoredSnapshot(snapshot))

    expect(adapter.load()).toBeNull()
    expect(storage.getItem("uad-mock-v1")).toBeNull()
  })

  it("clears stored data explicitly", () => {
    const storage = createStorage()
    const adapter = new LocalStoragePersistenceAdapter(storage)

    adapter.save(createInitialMockSnapshot())
    adapter.clear()

    expect(storage.getItem("uad-mock-v1")).toBeNull()
  })
})
