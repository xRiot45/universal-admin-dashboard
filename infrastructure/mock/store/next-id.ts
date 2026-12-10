import type { MockDatabaseSnapshot } from "./mock-database.types"
import type { MockCollectionName } from "./mock-database.types"

const PREFIXES: Record<MockCollectionName, string> = {
  users: "usr",
  roles: "role",
  notifications: "ntf",
  auditLogs: "log",
  files: "file",
  supportTickets: "tkt",
  supportMessages: "msg",
}

export function nextId(
  draft: MockDatabaseSnapshot,
  collection: MockCollectionName,
  prefix = PREFIXES[collection]
): string {
  const next = (draft.sequences[collection] ?? 0) + 1

  draft.sequences[collection] = next

  return `${prefix}_${String(next).padStart(4, "0")}`
}
