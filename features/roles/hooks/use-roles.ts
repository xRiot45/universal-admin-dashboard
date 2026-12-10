"use client"

import * as React from "react"
import type { SortingState } from "@tanstack/react-table"

import { useServices } from "@/composition/use-services"
import type { PaginatedResult } from "@/lib/types/data"
import { toAppError } from "@/lib/types/errors"
import type { AppError } from "@/lib/types/errors"

import type { Permission, Role, RoleListRow } from "../types/role.types"
import {
  ROLE_DEFAULT_SORT,
  ROLE_PAGE_SIZE,
  toRoleSortParams,
} from "../utils/role-table"

const EMPTY_RESULT: PaginatedResult<RoleListRow> = {
  data: [],
  total: 0,
  page: 1,
  pageSize: ROLE_PAGE_SIZE,
  totalPages: 0,
}

export function useRoles() {
  const services = useServices()
  const [search, setSearchValue] = React.useState("")
  const deferredSearch = React.useDeferredValue(search)
  const [permission, setPermissionValue] = React.useState<
    Permission | undefined
  >()
  const [page, setPageValue] = React.useState(1)
  const [sort, setSortValue] = React.useState(ROLE_DEFAULT_SORT)
  const [result, setResult] =
    React.useState<PaginatedResult<RoleListRow>>(EMPTY_RESULT)
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<AppError | null>(null)
  const [refreshToken, setRefreshToken] = React.useState(0)

  React.useEffect(() => {
    let active = true

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoading(true)
    setError(null)

    services.roles
      .listWithCounts(
        { search: deferredSearch, permission },
        { page, pageSize: ROLE_PAGE_SIZE },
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
  }, [services, deferredSearch, permission, page, sort, refreshToken])

  const setSearch = React.useCallback((value: string) => {
    setSearchValue(value)
    setPageValue(1)
  }, [])

  const setPermission = React.useCallback((value?: Permission) => {
    setPermissionValue(value)
    setPageValue(1)
  }, [])

  const setPage = React.useCallback((value: number) => {
    setPageValue(value)
  }, [])

  const setSort = React.useCallback((sorting: SortingState) => {
    setSortValue(toRoleSortParams(sorting))
    setPageValue(1)
  }, [])

  const refresh = React.useCallback(() => {
    setRefreshToken((token) => token + 1)
  }, [])

  const clearFilters = React.useCallback(() => {
    setSearchValue("")
    setPermissionValue(undefined)
    setPageValue(1)
  }, [])

  return {
    data: result.data,
    total: result.total,
    totalPages: result.totalPages,
    isLoading,
    error,
    query: { search, permission, page, pageSize: ROLE_PAGE_SIZE, sort },
    pagination: {
      pageIndex: Math.max(page - 1, 0),
      pageSize: ROLE_PAGE_SIZE,
    },
    setSearch,
    setPermission,
    setPage,
    setSort,
    refresh,
    clearFilters,
  }
}

export function useRoleOptions() {
  const services = useServices()
  const [roles, setRoles] = React.useState<Role[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<AppError | null>(null)

  React.useEffect(() => {
    let active = true

    services.roles
      .list({}, { page: 1, pageSize: 100 }, [{ id: "name", desc: false }])
      .then((response) => {
        if (active) {
          setRoles(response.data)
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
  }, [services])

  return { roles, isLoading, error }
}
