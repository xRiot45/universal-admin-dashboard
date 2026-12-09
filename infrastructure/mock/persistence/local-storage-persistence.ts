import { assertReferentialIntegrity } from "@/infrastructure/mock/store/referential-integrity"
import type { MockDatabaseSnapshot } from "@/infrastructure/mock/store/mock-database.types"

import {
  serializeStoredSnapshot,
  storedMockSnapshotSchema,
} from "./snapshot.schema"
import type { MockPersistenceAdapter, StorageLike } from "./persistence.types"

export const MOCK_STORAGE_KEY = "uad-mock-v1"

export class LocalStoragePersistenceAdapter implements MockPersistenceAdapter {
  constructor(private readonly storage?: StorageLike) {}

  load(): MockDatabaseSnapshot | null {
    const storage = this.getStorage()

    if (!storage) {
      return null
    }

    const raw = storage.getItem(MOCK_STORAGE_KEY)

    if (!raw) {
      return null
    }

    try {
      const parsed = JSON.parse(raw)
      const result = storedMockSnapshotSchema.safeParse(parsed)

      if (!result.success) {
        storage.removeItem(MOCK_STORAGE_KEY)
        return null
      }

      assertReferentialIntegrity(result.data.data)
      return result.data.data
    } catch {
      storage.removeItem(MOCK_STORAGE_KEY)
      return null
    }
  }

  save(snapshot: MockDatabaseSnapshot): void {
    const storage = this.getStorage()

    if (!storage) {
      return
    }

    storage.setItem(MOCK_STORAGE_KEY, serializeStoredSnapshot(snapshot))
  }

  clear(): void {
    this.getStorage()?.removeItem(MOCK_STORAGE_KEY)
  }

  private getStorage(): StorageLike | null {
    if (this.storage) {
      return this.storage
    }

    if (typeof window === "undefined") {
      return null
    }

    try {
      return window.localStorage
    } catch {
      return null
    }
  }
}
