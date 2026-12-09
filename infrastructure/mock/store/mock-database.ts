import type { Clock } from "@/lib/utils/clock"
import type { MockPersistenceAdapter } from "@/infrastructure/mock/persistence/persistence.types"

import type { MockDatabaseSnapshot } from "./mock-database.types"
import { assertReferentialIntegrity } from "./referential-integrity"

export interface MockDatabaseOptions {
  initialSnapshot: MockDatabaseSnapshot
  persistence: MockPersistenceAdapter
  clock: Clock
}

export class MockDatabase {
  readonly clock: Clock

  private readonly initialSnapshot: MockDatabaseSnapshot
  private readonly persistence: MockPersistenceAdapter
  private readonly listeners = new Set<() => void>()
  private snapshot: MockDatabaseSnapshot

  constructor({ initialSnapshot, persistence, clock }: MockDatabaseOptions) {
    this.initialSnapshot = structuredClone(initialSnapshot)
    this.snapshot = structuredClone(initialSnapshot)
    this.persistence = persistence
    this.clock = clock
  }

  getSnapshot(): Readonly<MockDatabaseSnapshot> {
    return this.snapshot
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener)

    return () => {
      this.listeners.delete(listener)
    }
  }

  mutate(mutator: (draft: MockDatabaseSnapshot) => void): void {
    const draft = structuredClone(this.snapshot)
    mutator(draft)
    assertReferentialIntegrity(draft)

    try {
      this.persistence.save(draft)
    } catch {
      // A storage quota failure must not discard an in-memory mutation.
    }

    this.snapshot = draft
    this.emit()
  }

  loadFromPersistence(): boolean {
    const loaded = this.persistence.load()

    if (!loaded) {
      return false
    }

    try {
      assertReferentialIntegrity(loaded)
    } catch {
      this.persistence.clear()
      return false
    }

    this.snapshot = loaded
    this.emit()

    return true
  }

  reset(): void {
    this.persistence.clear()
    this.snapshot = structuredClone(this.initialSnapshot)
    this.emit()
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener()
    }
  }
}
