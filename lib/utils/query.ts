import type {
  PaginatedResult,
  PaginationParams,
  SortParams,
} from "@/lib/types/data"
import { AppError } from "@/lib/types/errors"

const DEFAULT_PAGE = 1
const DEFAULT_PAGE_SIZE = 10
const MAX_PAGE_SIZE = 100

function normalizeInteger(value: number | undefined, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.trunc(value)
    : fallback
}

export function normalizePagination(
  input?: Partial<PaginationParams>
): PaginationParams {
  return {
    page: Math.max(DEFAULT_PAGE, normalizeInteger(input?.page, DEFAULT_PAGE)),
    pageSize: Math.min(
      MAX_PAGE_SIZE,
      Math.max(1, normalizeInteger(input?.pageSize, DEFAULT_PAGE_SIZE))
    ),
  }
}

function compareValues(left: unknown, right: unknown): number {
  if (left == null && right == null) {
    return 0
  }

  if (left == null) {
    return 1
  }

  if (right == null) {
    return -1
  }

  if (typeof left === "number" && typeof right === "number") {
    return left - right
  }

  const leftValue = String(left).toLowerCase()
  const rightValue = String(right).toLowerCase()

  if (leftValue === rightValue) {
    return 0
  }

  return leftValue < rightValue ? -1 : 1
}

export function applySort<T extends { id: string }>(
  items: T[],
  sort: SortParams[] | undefined,
  allowedFields: ReadonlySet<string>,
  defaultSort: SortParams[]
): T[] {
  const entries = sort && sort.length > 0 ? sort : defaultSort

  for (const entry of entries) {
    if (!allowedFields.has(entry.id)) {
      throw new AppError({
        code: "VALIDATION_ERROR",
        message: `Unknown sort field: ${entry.id}`,
        details: { field: entry.id },
      })
    }
  }

  return [...items].sort((left, right) => {
    for (const entry of entries) {
      const result = compareValues(
        left[entry.id as keyof T],
        right[entry.id as keyof T]
      )

      if (result !== 0) {
        return entry.desc ? -result : result
      }
    }

    const leftId = left.id.toLowerCase()
    const rightId = right.id.toLowerCase()

    return leftId < rightId ? -1 : leftId > rightId ? 1 : 0
  })
}

export function paginate<T>(
  items: T[],
  pagination: PaginationParams
): PaginatedResult<T> {
  const total = items.length
  const totalPages = Math.ceil(total / pagination.pageSize)
  const start = (pagination.page - 1) * pagination.pageSize

  return {
    data: items.slice(start, start + pagination.pageSize),
    total,
    page: pagination.page,
    pageSize: pagination.pageSize,
    totalPages,
  }
}

export function matchesSearch(
  values: Array<string | null | undefined>,
  query: string | undefined
): boolean {
  const needle = query?.trim().toLowerCase()

  if (!needle) {
    return true
  }

  return values.some((value) => value?.toLowerCase().includes(needle))
}
