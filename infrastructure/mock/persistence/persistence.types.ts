import type { MockDatabaseSnapshot } from "@/infrastructure/mock/store/mock-database.types"

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export interface MockPersistenceAdapter {
  load(): MockDatabaseSnapshot | null
  save(snapshot: MockDatabaseSnapshot): void
  clear(): void
}
