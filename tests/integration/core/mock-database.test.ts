import { describe, expect, it } from "vitest"

import { MockDatabase } from "@/infrastructure/mock/store/mock-database"
import { NoopPersistenceAdapter } from "@/infrastructure/mock/persistence/noop-persistence"
import { createInitialMockSnapshot } from "@/infrastructure/mock/fixtures"
import { fixedClock } from "@/lib/utils/clock"
import { AppError } from "@/lib/types/errors"

function createDatabase() {
  return new MockDatabase({
    initialSnapshot: createInitialMockSnapshot(),
    persistence: new NoopPersistenceAdapter(),
    clock: fixedClock("2026-12-08T09:00:00.000Z"),
  })
}

describe("MockDatabase", () => {
  it("keeps snapshots stable and immutable across mutations", () => {
    const database = createDatabase()
    const before = database.getSnapshot()
    const user = before.users[0]

    database.mutate((draft) => {
      draft.users[0] = { ...draft.users[0]!, name: "Updated Name" }
    })

    const after = database.getSnapshot()

    expect(after).not.toBe(before)
    expect(before.users[0]?.name).toBe(user?.name)
    expect(after.users[0]?.name).toBe("Updated Name")
  })

  it("rolls back invalid relational mutations", () => {
    const database = createDatabase()
    const before = database.getSnapshot()

    expect(() =>
      database.mutate((draft) => {
        draft.users[0] = { ...draft.users[0]!, roleId: "role_missing" }
      })
    ).toThrow(AppError)

    expect(database.getSnapshot()).toBe(before)
  })

  it("notifies subscribers and resets to the fixture", () => {
    const database = createDatabase()
    let calls = 0
    const unsubscribe = database.subscribe(() => {
      calls += 1
    })

    database.mutate((draft) => {
      draft.users[0] = { ...draft.users[0]!, name: "Changed" }
    })
    database.reset()
    expect(database.getSnapshot().users[0]?.name).toBe(
      createInitialMockSnapshot().users[0]?.name
    )
    unsubscribe()
    database.mutate((draft) => {
      draft.users[0] = { ...draft.users[0]!, name: "After unsubscribe" }
    })

    expect(calls).toBe(2)
  })
})
