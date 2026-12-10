"use client"

import * as React from "react"
import type { SortingState } from "@tanstack/react-table"

import { useServices } from "@/composition/use-services"
import type { PaginatedResult, SortParams } from "@/lib/types/data"
import { toAppError } from "@/lib/types/errors"
import type { AppError } from "@/lib/types/errors"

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
  status?: UserStatus
  roleId?: string
  page: number
  pageSize: number
  sort: SortParams[]
}

interface UseUsersOptions {
  initialRoleId?: string
}

const EMPTY_RESULT: PaginatedResult<User> = {
  data: [],
  total: 0,
  page: 1,
  pageSize: USER_PAGE_SIZE,
  totalPages: 0,
}

export function useUsers({ initialRoleId }: UseUsersOptions = {}) {
  const services = useServices()
  const [search, setSearchValue] = React.useState("")
  const deferredSearch = React.useDeferredValue(search)
  const [status, setStatusValue] = React.useState<UserStatus | undefined>()
  const [roleId, setRoleValue] = React.useState<string | undefined>(
    initialRoleId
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
        { search: deferredSearch, status, roleId },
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
  }, [services, deferredSearch, status, roleId, page, sort, refreshToken])

  const setSearch = React.useCallback((value: string) => {
    setSearchValue(value)
    setPageValue(1)
  }, [])

  const setStatus = React.useCallback((value?: UserStatus) => {
    setStatusValue(value)
    setPageValue(1)
  }, [])

  const setRole = React.useCallback((value?: string) => {
    setRoleValue(value)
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
    setStatusValue(undefined)
    setRoleValue(undefined)
    setPageValue(1)
  }, [])

  return {
    data: result.data,
    total: result.total,
    totalPages: result.totalPages,
    isLoading,
    error,
    query: {
      search,
      status,
      roleId,
      page,
      pageSize: USER_PAGE_SIZE,
      sort,
    } satisfies UserListQuery,
    pagination: toPaginationState(page),
    setSearch,
    setStatus,
    setRole,
    setPage,
    setSort,
    refresh,
    clearFilters,
    getRowId: getUserRowId,
  }
}
