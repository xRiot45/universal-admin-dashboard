import { describe, expect, it } from "vitest"

import { createRolesFixture } from "@/infrastructure/mock/datasets/roles.mock"
import {
  USER_IMPORT_MAX_ROWS,
  parseUserImport,
} from "@/features/users/utils/user-import"

const roles = createRolesFixture()
const manager = roles.find((role) => role.key === "manager")!

describe("parseUserImport", () => {
  it("maps a valid row and defaults status to active", () => {
    const result = parseUserImport(
      "name,email,role,status\nJane Doe,JANE@example.com,Manager,\n",
      roles,
      new Set()
    )

    expect(result.fileErrors).toEqual([])
    expect(result.rows[0]).toMatchObject({
      line: 2,
      name: "Jane Doe",
      email: "jane@example.com",
      roleId: manager.id,
      errors: [],
    })
    expect(result.rows[0]?.input).toMatchObject({
      email: "jane@example.com",
      status: "active",
    })
  })

  it("accepts a role key and reports unknown roles", () => {
    const byKey = parseUserImport(
      "name,email,role\nJane,jane@example.com,staff\n",
      roles,
      new Set()
    )
    const unknown = parseUserImport(
      "name,email,role\nJane,jane@example.com,Missing\n",
      roles,
      new Set()
    )

    expect(byKey.rows[0]?.errors).toEqual([])
    expect(unknown.rows[0]?.errors[0]).toMatch(/unknown role/i)
    expect(unknown.rows[0]?.input).toBeUndefined()
  })

  it("rejects existing and duplicate emails", () => {
    const existing = parseUserImport(
      "name,email,role\nJane,jane@example.com,Manager\n",
      roles,
      new Set(["jane@example.com"])
    )
    const duplicate = parseUserImport(
      "name,email,role\nJane,jane@example.com,Manager\nJohn,jane@example.com,Manager\n",
      roles,
      new Set()
    )

    expect(existing.rows[0]?.errors[0]).toMatch(/already exists/i)
    expect(duplicate.rows[0]?.errors).toEqual([])
    expect(duplicate.rows[1]?.errors[0]).toMatch(/more than once/i)
  })

  it("reports missing columns and invalid rows", () => {
    expect(
      parseUserImport("name,email\nJane,jane@example.com\n", roles, new Set())
        .fileErrors[0]
    ).toMatch(/missing required column/i)

    const invalid = parseUserImport(
      "name,email,role\nJ,jane@example.com,Manager\n",
      roles,
      new Set()
    )
    expect(invalid.rows[0]?.errors.join(" ")).toMatch(/name/i)
  })

  it("rejects files over the row limit", () => {
    const rows = Array.from(
      { length: USER_IMPORT_MAX_ROWS + 1 },
      (_, index) => `User ${index},user${index}@example.com,Manager`
    ).join("\n")
    const result = parseUserImport(
      `name,email,role\n${rows}\n`,
      roles,
      new Set()
    )

    expect(result.fileErrors[0]).toMatch(/limit/i)
  })
})
