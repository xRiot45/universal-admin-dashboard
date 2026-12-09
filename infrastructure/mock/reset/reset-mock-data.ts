import type { MockDatabase } from "../store/mock-database"

export function resetMockData(database: MockDatabase): void {
  database.reset()
}
