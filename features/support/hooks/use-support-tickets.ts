"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import type { SortingState } from "@tanstack/react-table"

import { useServices } from "@/composition/use-services"
import type { PaginatedResult, SortParams } from "@/lib/types/data"
import { AppError, toAppError } from "@/lib/types/errors"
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
  const [status, setStatusValue] = React.useState<TicketStatus | undefined>()
  const [priority, setPriorityValue] = React.useState<
    TicketPriority | undefined
  >()
  const [category, setCategoryValue] = React.useState<
    TicketCategory | undefined
  >()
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
        { search: deferredSearch, status, priority, category },
        { page, pageSize: SUPPORT_PAGE_SIZE },
        sort
      )
      .then((response) => {
        if (active) {
          setResult(response)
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
    status,
    priority,
    category,
    page,
    sort,
    refreshToken,
  ])

  const setSearch = React.useCallback((value: string) => {
    setSearchValue(value)
    setPageValue(1)
  }, [])
  const setStatus = React.useCallback((value?: TicketStatus) => {
    setStatusValue(value)
    setPageValue(1)
  }, [])
  const setPriority = React.useCallback((value?: TicketPriority) => {
    setPriorityValue(value)
    setPageValue(1)
  }, [])
  const setCategory = React.useCallback((value?: TicketCategory) => {
    setCategoryValue(value)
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
    setStatusValue(undefined)
    setPriorityValue(undefined)
    setCategoryValue(undefined)
    setPageValue(1)
  }, [])

  const emptyPreview = previewState === "empty"

  return {
    data: emptyPreview ? [] : result.data,
    total: emptyPreview ? 0 : result.total,
    isLoading: previewState ? false : isLoading,
    error: previewState === "error" ? PREVIEW_ERROR : error,
    query: { search, status, priority, category, page, sort },
    pagination: {
      pageIndex: Math.max(page - 1, 0),
      pageSize: SUPPORT_PAGE_SIZE,
    },
    setSearch,
    setStatus,
    setPriority,
    setCategory,
    setPage,
    setSort,
    refresh,
    clearFilters,
  }
}
