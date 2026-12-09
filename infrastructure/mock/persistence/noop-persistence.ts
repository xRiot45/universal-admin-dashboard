import type { MockDatabaseSnapshot } from "@/infrastructure/mock/store/mock-database.types"

export class NoopPersistenceAdapter {
  load(): MockDatabaseSnapshot | null {
    return null
  }

  save(): void {}

  clear(): void {}
}
