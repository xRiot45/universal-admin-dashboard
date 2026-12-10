import { describe, expect, it } from "vitest"

import { nextId } from "@/infrastructure/mock/store/next-id"
import type { MockDatabaseSnapshot } from "@/infrastructure/mock/store/mock-database.types"

function createSnapshot(): MockDatabaseSnapshot {
  return {
    users: [],
    roles: [],
    notifications: [],
    auditLogs: [],
    files: [],
    supportTickets: [],
    supportMessages: [],
    sequences: {
      users: 0,
      roles: 0,
      notifications: 0,
      auditLogs: 0,
      files: 0,
      supportTickets: 0,
      supportMessages: 0,
    },
  }
}

describe("nextId", () => {
  it("increments each collection independently", () => {
    const snapshot = createSnapshot()

    expect(nextId(snapshot, "users")).toBe("usr_0001")
    expect(nextId(snapshot, "users")).toBe("usr_0002")
    expect(nextId(snapshot, "roles")).toBe("role_0001")
    expect(nextId(snapshot, "notifications")).toBe("ntf_0001")
    expect(nextId(snapshot, "auditLogs")).toBe("log_0001")
    expect(snapshot.sequences.users).toBe(2)
  })
})
