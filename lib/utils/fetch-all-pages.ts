import type { PaginatedResult, PaginationParams } from "@/lib/types/data"
import { AppError } from "@/lib/types/errors"

export const EXPORT_PAGE_SIZE = 100
export const EXPORT_MAX_ROWS = 1000

export async function fetchAllPages<T>(
  fetchPage: (pagination: PaginationParams) => Promise<PaginatedResult<T>>
): Promise<T[]> {
  const first = await fetchPage({ page: 1, pageSize: EXPORT_PAGE_SIZE })

  if (first.total > EXPORT_MAX_ROWS) {
    throw new AppError({
      code: "VALIDATION_ERROR",
      message: `Export is limited to ${EXPORT_MAX_ROWS} rows.`,
      details: { total: first.total, limit: EXPORT_MAX_ROWS },
    })
  }

  const rows = [...first.data]

  for (let page = 2; page <= first.totalPages; page += 1) {
    const result = await fetchPage({ page, pageSize: EXPORT_PAGE_SIZE })
    rows.push(...result.data)

    if (rows.length >= first.total) {
      break
    }
  }

  return rows.slice(0, first.total)
}
