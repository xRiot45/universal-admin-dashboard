import type { SortingState } from "@tanstack/react-table"

import type { SortParams } from "@/lib/types/data"

import type { User } from "../types/user.types"

export const USER_PAGE_SIZE = 10
export const USER_DEFAULT_SORT: SortParams[] = [{ id: "createdAt", desc: true }]

export function toPaginationState(page: number, pageSize = USER_PAGE_SIZE) {
  return { pageIndex: Math.max(page - 1, 0), pageSize }
}

export function toSortParams(sorting: SortingState): SortParams[] {
  return sorting.map((entry) => ({ id: entry.id, desc: entry.desc }))
}

export function toSortingState(sort: SortParams[]): SortingState {
  return sort.map((entry) => ({ id: entry.id, desc: entry.desc }))
}

export function getUserRowId(user: User): string {
  return user.id
}

export function getUserRowLabel(user: User): string {
  return `${user.name} (${user.email})`
}
