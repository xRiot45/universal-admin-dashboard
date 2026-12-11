import { describe, expect, it } from "vitest"
import type { DataTableColumn } from "@/components/data-table/data-table"
import { buildExportColumns } from "@/components/data-table/data-table-export-button"

interface Row {
  name: string
  status: string
}

const columns = [
  {
    id: "name",
    header: "Name",
    meta: {
      exportValue: (row: Row) => row.name,
    },
  },
  {
    id: "status",
    header: "Status",
    meta: {
      exportLabel: "Account status",
      exportValue: (row: Row) => row.status,
    },
  },
  {
    id: "actions",
    header: "Actions",
  },
] as unknown as DataTableColumn<Row>[]

describe("buildExportColumns", () => {
  it("only exports visible columns with an export value", () => {
    const result = buildExportColumns(columns, ["status", "name", "actions"])

    expect(result.map((column) => column.label)).toEqual([
      "Account status",
      "Name",
    ])
    expect(result[0]?.getValue({ name: "Jane", status: "active" })).toBe(
      "active"
    )
  })

  it("respects the visible column order", () => {
    expect(
      buildExportColumns(columns, ["name", "status"]).map(
        (column) => column.key
      )
    ).toEqual(["name", "status"])
  })

  it("returns nothing when no column can be exported", () => {
    expect(buildExportColumns(columns, ["actions"])).toEqual([])
  })
})
