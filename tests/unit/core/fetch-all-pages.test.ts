import { describe, expect, it, vi } from "vitest"

import { EXPORT_MAX_ROWS, fetchAllPages } from "@/lib/utils/fetch-all-pages"
import type { PaginatedResult } from "@/lib/types/data"

function page<T>(
  data: T[],
  total: number,
  pageNumber: number,
  pageSize = 100
): PaginatedResult<T> {
  return {
    data,
    total,
    page: pageNumber,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  }
}

describe("fetchAllPages", () => {
  it("returns a single page", async () => {
    const fetchPage = vi.fn(async () => page(["a", "b"], 2, 1))

    await expect(fetchAllPages(fetchPage)).resolves.toEqual(["a", "b"])
    expect(fetchPage).toHaveBeenCalledTimes(1)
  })

  it("loads every page", async () => {
    const fetchPage = vi.fn(async ({ page: pageNumber }) => {
      if (pageNumber === 1) return page(["a", "b"], 3, 1, 2)
      return page(["c"], 3, 2, 2)
    })

    await expect(fetchAllPages(fetchPage)).resolves.toEqual(["a", "b", "c"])
    expect(fetchPage).toHaveBeenCalledTimes(2)
  })

  it("rejects when the dataset exceeds the export limit", async () => {
    const fetchPage = vi.fn(async () => page(["a"], EXPORT_MAX_ROWS + 1, 1))

    await expect(fetchAllPages(fetchPage)).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
    })
  })
})
