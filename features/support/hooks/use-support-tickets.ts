"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import type { SortingState } from "@tanstack/react-table"

import { useServices } from "@/composition/use-services"
import type { PaginatedResult, SortParams } from "@/lib/types/data"
import { AppError, toAppError } from "@/lib/types/errors"
import { fetchAllPages } from "@/lib/utils/fetch-all-pages"
import { parsePreviewState } from "@/lib/utils/preview-state"

import type {
  SupportTicketListRow,
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from "../types/support.types"

export const SUPPORT_PAGE_SIZE = 10
const DEFAULT_SORT: SortParams[] = [{ id: "updatedAt", desc: true }]
const PREVIEW_ERROR = new AppError({
  code: "UNKNOWN",
  message: "Support tickets could not be loaded.",
})
const EMPTY_RESULT: PaginatedResult<SupportTicketListRow> = {
  data: [],
  total: 0,
  page: 1,
  pageSize: SUPPORT_PAGE_SIZE,
  totalPages: 0,
}

export function useSupportTickets() {
  const services = useServices()
  const searchParams = useSearchParams()
  const previewState = parsePreviewState(searchParams.get("state"))
  const [search, setSearchValue] = React.useState("")
  const deferredSearch = React.useDeferredValue(search)
  const [statuses, setStatusesValue] = React.useState<TicketStatus[]>([])
  const [priorities, setPrioritiesValue] = React.useState<TicketPriority[]>([])
  const [categories, setCategoriesValue] = React.useState<TicketCategory[]>([])
  const [page, setPageValue] = React.useState(1)
  const [sort, setSortValue] = React.useState(DEFAULT_SORT)
  const [result, setResult] =
    React.useState<PaginatedResult<SupportTicketListRow>>(EMPTY_RESULT)
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<AppError | null>(null)
  const [refreshToken, setRefreshToken] = React.useState(0)

  React.useEffect(() => {
    let active = true

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoading(true)
    setError(null)

    services.support
      .list(
        {
          search: deferredSearch,
          status: statuses,
          priority: priorities,
          category: categories,
        },
        { page, pageSize: SUPPORT_PAGE_SIZE },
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
  }, [
    services,
    deferredSearch,
    statuses,
    priorities,
    categories,
    page,
    sort,
    refreshToken,
  ])

  const setSearch = React.useCallback((value: string) => {
    setSearchValue(value)
    setPageValue(1)
  }, [])
  const setStatuses = React.useCallback((value: TicketStatus[]) => {
    setStatusesValue(value)
    setPageValue(1)
  }, [])
  const setPriorities = React.useCallback((value: TicketPriority[]) => {
    setPrioritiesValue(value)
    setPageValue(1)
  }, [])
  const setCategories = React.useCallback((value: TicketCategory[]) => {
    setCategoriesValue(value)
    setPageValue(1)
  }, [])
  const setPage = React.useCallback((value: number) => {
    setPageValue(value)
  }, [])
  const setSort = React.useCallback((sorting: SortingState) => {
    setSortValue(sorting.map((item) => ({ id: item.id, desc: item.desc })))
    setPageValue(1)
  }, [])
  const refresh = React.useCallback(() => {
    setRefreshToken((token) => token + 1)
  }, [])
  const clearFilters = React.useCallback(() => {
    setSearchValue("")
    setStatusesValue([])
    setPrioritiesValue([])
    setCategoriesValue([])
    setPageValue(1)
  }, [])

  const loadAllRows = React.useCallback(
    () =>
      fetchAllPages((pagination) =>
        services.support.list(
          {
            search: deferredSearch,
            status: statuses,
            priority: priorities,
            category: categories,
          },
          pagination,
          sort
        )
      ),
    [categories, deferredSearch, priorities, services, sort, statuses]
  )

  const emptyPreview = previewState === "empty"

  return {
    data: emptyPreview ? [] : result.data,
    total: emptyPreview ? 0 : result.total,
    isLoading: previewState ? false : isLoading,
    error: previewState === "error" ? PREVIEW_ERROR : error,
    query: {
      search,
      statuses,
      priorities,
      categories,
      page,
      sort,
    },
    pagination: {
      pageIndex: Math.max(page - 1, 0),
      pageSize: SUPPORT_PAGE_SIZE,
    },
    setSearch,
    setStatuses,
    setPriorities,
    setCategories,
    setPage,
    setSort,
    refresh,
    clearFilters,
    loadAllRows,
  }
}
