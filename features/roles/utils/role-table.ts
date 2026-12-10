import type { SortingState } from "@tanstack/react-table"

import type { SortParams } from "@/lib/types/data"

import type { Role } from "../types/role.types"

export const ROLE_PAGE_SIZE = 10
export const ROLE_DEFAULT_SORT: SortParams[] = [{ id: "name", desc: false }]

export function toRoleSortParams(sorting: SortingState): SortParams[] {
  return sorting.map((entry) => ({ id: entry.id, desc: entry.desc }))
}

export function toRoleSortingState(sort: SortParams[]): SortingState {
  return sort.map((entry) => ({ id: entry.id, desc: entry.desc }))
}

export function getRoleRowId(role: Role): string {
  return role.id
}

export function getRoleRowLabel(role: Role): string {
  return role.name
}
