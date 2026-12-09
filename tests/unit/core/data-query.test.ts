import { describe, expect, it } from "vitest"

import { AppError } from "@/lib/types/errors"
import type { PaginationParams, SortParams } from "@/lib/types/data"
import {
  applySort,
  matchesSearch,
  normalizePagination,
  paginate,
} from "@/lib/utils/query"

const ALLOWED = new Set(["name", "createdAt"])

interface Row {
  id: string
  name: string | null
  createdAt: string
}

describe("query helpers", () => {
  it("normalizes pagination with defaults and limits", () => {
    expect(normalizePagination()).toEqual({ page: 1, pageSize: 10 })
    expect(normalizePagination({ page: 0, pageSize: 500 })).toEqual({
      page: 1,
      pageSize: 100,
    })
    expect(normalizePagination({ page: 2.9, pageSize: 7.8 })).toEqual({
      page: 2,
      pageSize: 7,
    })
  })

  it("paginates after filtering", () => {
    const rows = Array.from({ length: 25 }, (_, index) => ({
      id: `row_${index + 1}`,
      name: `Row ${index + 1}`,
      createdAt: "2026-12-08T09:00:00.000Z",
    }))

    const result = paginate(rows, { page: 3, pageSize: 10 })

    expect(result).toMatchObject({
      total: 25,
      page: 3,
      pageSize: 10,
      totalPages: 3,
    })
    expect(result.data).toHaveLength(5)
  })

  it("returns zero pages for an empty result", () => {
    expect(paginate([], { page: 1, pageSize: 10 })).toEqual({
      data: [],
      total: 0,
      page: 1,
      pageSize: 10,
      totalPages: 0,
    })
  })

  it("applies multi-column sort with a stable id tie-breaker", () => {
    const rows: Row[] = [
      { id: "b", name: "Zed", createdAt: "2026-12-08T09:00:00.000Z" },
      { id: "a", name: "Zed", createdAt: "2026-luv" },
      { id: "c", name: "Ada", createdAt: "2026-12-08T09:00:00.000Z" },
    ]

    const sorted = applySort(rows, [{ id: "name", desc: false }], ALLOWED, [
      { id: "createdAt", desc: true },
    ])

    expect(sorted.map((row) => row.id)).toEqual(["c", "a", "b"])
  })

  it("keeps null values last and throws on unknown sort fields", () => {
    const rows: Row[] = [
      { id: "a", name: null, createdAt: "2026-12-08T09:00:00.000Z" },
      { id: "b", name: "Ada", createdAt: "2026-12-08T09:00:00.000Z" },
    ]

    expect(
      applySort(rows, [{ id: "name", desc: false }], ALLOWED, []).map(
        (row) => row.id
      )
    ).toEqual(["b", "a"])

    expect(() =>
      applySort(rows, [{ id: "email", desc: false }], ALLOWED, [])
    ).toThrow(AppError)
  })

  it("uses the default sort when no sort is provided", () => {
    const rows: Row[] = [
      { id: "a", name: "Ada", createdAt: "2026-12-08T09:00:00.000Z" },
      { id: "b", name: "Zed", createdAt: "2026-12-09T09:00:00.000Z" },
    ]

    expect(
      applySort(rows, undefined, ALLOWED, [
        { id: "createdAt", desc: true },
      ]).map((row) => row.id)
    ).toEqual(["b", "a"])
  })

  it("matches search by trimmed case-insensitive substring", () => {
    expect(
      matchesSearch(["Alex Super Admin", "alex@example.com"], " SUPER ")
    ).toBe(true)
    expect(matchesSearch(["Alex"], "sarah")).toBe(false)
    expect(matchesSearch(["Alex"], "   ")).toBe(true)
  })

  it("supports sort arrays on pagination input", () => {
    const pagination: PaginationParams = { page: 1, pageSize: 10 }
    const sort: SortParams[] = [{ id: "name", desc: true }]

    expect(pagination.page).toBe(1)
    expect(sort[0]?.desc).toBe(true)
  })
})
