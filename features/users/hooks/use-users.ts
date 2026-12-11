"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import type { SortingState } from "@tanstack/react-table"

import { useServices } from "@/composition/use-services"
import type { PaginatedResult, SortParams } from "@/lib/types/data"
import { AppError, toAppError } from "@/lib/types/errors"
import { fetchAllPages } from "@/lib/utils/fetch-all-pages"
import { parsePreviewState } from "@/lib/utils/preview-state"

import type { User, UserStatus } from "../types/user.types"
import {
  USER_DEFAULT_SORT,
  USER_PAGE_SIZE,
  getUserRowId,
  toPaginationState,
  toSortParams,
} from "../utils/user-table"

export interface UserListQuery {
  search: string
  statuses: UserStatus[]
  roleIds: string[]
  page: number
  pageSize: number
  sort: SortParams[]
}

interface UseUsersOptions {
  initialRoleId?: string
}

const PREVIEW_ERROR = new AppError({
  code: "UNKNOWN",
  message: "Users could not be loaded.",
})
const EMPTY_RESULT: PaginatedResult<User> = {
  data: [],
  total: 0,
  page: 1,
  pageSize: USER_PAGE_SIZE,
  totalPages: 0,
}

export function useUsers({ initialRoleId }: UseUsersOptions = {}) {
  const services = useServices()
  const searchParams = useSearchParams()
  const previewState = parsePreviewState(searchParams.get("state"))
  const [search, setSearchValue] = React.useState("")
  const deferredSearch = React.useDeferredValue(search)
  const [statuses, setStatusesValue] = React.useState<UserStatus[]>([])
  const [roleIds, setRoleIdsValue] = React.useState<string[]>(
    initialRoleId ? [initialRoleId] : []
  )
  const [page, setPageValue] = React.useState(1)
  const [sort, setSortValue] = React.useState<SortParams[]>(USER_DEFAULT_SORT)
  const [result, setResult] =
    React.useState<PaginatedResult<User>>(EMPTY_RESULT)
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<AppError | null>(null)
  const [refreshToken, setRefreshToken] = React.useState(0)

  React.useEffect(() => {
    let active = true

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoading(true)
    setError(null)

    services.users
      .list(
        { search: deferredSearch, status: statuses, roleId: roleIds },
        { page, pageSize: USER_PAGE_SIZE },
        sort
      )
      .then((response) => {
        if (!active) {
          return
        }

        setResult(response)

        if (response.totalPages > 0 && page > response.totalPages) {
          setPageValue(response.totalPages)
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(toAppError(cause))
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [services, deferredSearch, statuses, roleIds, page, sort, refreshToken])

  const setSearch = React.useCallback((value: string) => {
    setSearchValue(value)
    setPageValue(1)
  }, [])

  const setStatuses = React.useCallback((value: UserStatus[]) => {
    setStatusesValue(value)
    setPageValue(1)
  }, [])

  const setRoleIds = React.useCallback((value: string[]) => {
    setRoleIdsValue(value)
    setPageValue(1)
  }, [])

  const setPage = React.useCallback((value: number) => {
    setPageValue(value)
  }, [])

  const setSort = React.useCallback((sorting: SortingState) => {
    setSortValue(toSortParams(sorting))
    setPageValue(1)
  }, [])

  const refresh = React.useCallback(() => {
    setRefreshToken((token) => token + 1)
  }, [])

  const clearFilters = React.useCallback(() => {
    setSearchValue("")
    setStatusesValue([])
    setRoleIdsValue([])
    setPageValue(1)
  }, [])

  const loadAllRows = React.useCallback(
    () =>
      fetchAllPages((pagination) =>
        services.users.list(
          { search: deferredSearch, status: statuses, roleId: roleIds },
          pagination,
          sort
        )
      ),
    [deferredSearch, roleIds, services, sort, statuses]
  )

  const emptyPreview = previewState === "empty"

  return {
    data: emptyPreview ? [] : result.data,
    total: emptyPreview ? 0 : result.total,
    totalPages: result.totalPages,
    isLoading: previewState ? false : isLoading,
    error: previewState === "error" ? PREVIEW_ERROR : error,
    query: {
      search,
      statuses,
      roleIds,
      page,
      pageSize: USER_PAGE_SIZE,
      sort,
    } satisfies UserListQuery,
    pagination: toPaginationState(page),
    setSearch,
    setStatuses,
    setRoleIds,
    setPage,
    setSort,
    refresh,
    clearFilters,
    loadAllRows,
    getRowId: getUserRowId,
  }
}
