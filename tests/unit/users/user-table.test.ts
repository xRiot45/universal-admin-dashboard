import { describe, expect, it } from "vitest"

import {
  USER_DEFAULT_SORT,
  USER_PAGE_SIZE,
  getUserRowId,
  getUserRowLabel,
  toPaginationState,
  toSortParams,
  toSortingState,
} from "@/features/users/utils/user-table"
import type { User } from "@/features/users/types/user.types"

const USER: User = {
  id: "usr_0042",
  name: "Maya Turner",
  email: "maya@example.com",
  roleId: "role_0006",
  status: "active",
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-02T00:00:00.000Z",
}

describe("user table mapping", () => {
  it("maps one-based pages to TanStack page indexes", () => {
    expect(toPaginationState(1)).toEqual({ pageIndex: 0, pageSize: 10 })
    expect(toPaginationState(4)).toEqual({ pageIndex: 3, pageSize: 10 })
    expect(USER_PAGE_SIZE).toBe(10)
  })

  it("maps sorting state in both directions", () => {
    const sorting = [
      { id: "name", desc: false },
      { id: "createdAt", desc: true },
    ]

    expect(toSortParams(sorting)).toEqual(sorting)
    expect(toSortingState(USER_DEFAULT_SORT)).toEqual(USER_DEFAULT_SORT)
  })

  it("uses stable row ids and a readable label", () => {
    expect(getUserRowId(USER)).toBe("usr_0042")
    expect(getUserRowLabel(USER)).toBe("Maya Turner (maya@example.com)")
  })
})
