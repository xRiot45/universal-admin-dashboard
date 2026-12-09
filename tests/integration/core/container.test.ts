import { describe, expect, it } from "vitest"

import { createAppContainer } from "@/composition/container"
import { AppError } from "@/lib/types/errors"

describe("app container", () => {
  it("creates the mock service graph", async () => {
    const container = createAppContainer({
      dataSource: "mock",
      persistenceMode: "memory",
    })

    const users = await container.services.users.list(
      {},
      { page: 1, pageSize: 10 }
    )

    expect(users.total).toBe(50)
    expect(container.services.roles).toBeDefined()
    expect(container.services.notifications).toBeDefined()
    expect(container.services.auditLogs).toBeDefined()
  })

  it("resets data and sequences", async () => {
    const container = createAppContainer({
      dataSource: "mock",
      persistenceMode: "memory",
    })

    await container.services.users.create({
      name: "Temporary User",
      email: "temporary@example.com",
      roleId: "role_0006",
    })

    expect(container.database.getSnapshot().users).toHaveLength(51)
    expect(container.database.getSnapshot().sequences.users).toBe(51)

    container.reset()

    expect(container.database.getSnapshot().users).toHaveLength(50)
    expect(container.database.getSnapshot().sequences.users).toBe(50)
    expect(container.database.getSnapshot().users[0]?.email).toBe(
      "alex@example.com"
    )
  })

  it("rejects the API data source in Phase 4", () => {
    expect(() =>
      createAppContainer({
        dataSource: "api",
        persistenceMode: "memory",
      })
    ).toThrow(AppError)
  })
})
