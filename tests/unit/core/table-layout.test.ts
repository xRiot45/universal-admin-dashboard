import { describe, expect, it } from "vitest"
import type { DataTableColumn } from "@/components/data-table/data-table"
import {
  createDefaultOrder,
  createDefaultVisibility,
  getColumnId,
  sanitizeOrder,
  sanitizeSizing,
  sanitizeVisibility,
} from "@/components/data-table/use-data-table-layout"
import {
  getTableLayoutStorageKey,
  parseTableLayout,
  tableLayoutSchema,
} from "@/components/data-table/table-layout-schema"

interface Row {
  id: string
}

const columns = [
  { id: "name", header: "Name" },
  { id: "email", header: "Email" },
  { id: "actions", header: "Actions", enableHiding: false },
] as unknown as DataTableColumn<Row>[]

describe("table layout", () => {
  it("builds a storage key per table", () => {
    expect(getTableLayoutStorageKey("users")).toBe("uad-table-layout-v1:users")
  })

  it("parses valid layout and rejects corrupt data", () => {
    expect(
      parseTableLayout(
        JSON.stringify({
          version: 1,
          visibility: { name: true },
          order: ["name"],
          sizing: { name: 200 },
        })
      )
    ).toMatchObject({ order: ["name"] })
    expect(parseTableLayout("not-json")).toBeNull()
    expect(
      parseTableLayout(
        JSON.stringify({
          version: 2,
          visibility: {},
          order: [],
          sizing: {},
        })
      )
    ).toBeNull()
  })

  it("rejects sizing outside the allowed range", () => {
    const result = tableLayoutSchema.safeParse({
      version: 1,
      visibility: {},
      order: [],
      sizing: { name: 10 },
    })

    expect(result.success).toBe(false)
  })

  it("keeps fixed columns visible and last", () => {
    expect(createDefaultVisibility(columns)).toEqual({
      name: true,
      email: true,
      actions: true,
    })
    expect(createDefaultOrder(columns)).toEqual(["name", "email", "actions"])
    expect(sanitizeOrder(columns, ["actions", "email", "name"])).toEqual([
      "email",
      "name",
      "actions",
    ])
  })

  it("keeps at least one data column visible", () => {
    expect(
      sanitizeVisibility(columns, {
        name: false,
        email: false,
        actions: false,
      })
    ).toEqual({ name: true, email: false, actions: true })
  })

  it("drops unknown columns and clamps sizes", () => {
    expect(
      sanitizeSizing(columns, {
        name: 20,
        email: 900,
        missing: 200,
      })
    ).toEqual({ name: 80, email: 480 })
  })

  it("resolves accessor key columns", () => {
    expect(
      getColumnId({
        accessorKey: "email",
        header: "Email",
      } as unknown as DataTableColumn<Row>)
    ).toBe("email")
  })
})
