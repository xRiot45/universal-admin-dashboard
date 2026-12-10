"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import type { SortingState } from "@tanstack/react-table"

import { useServices } from "@/composition/use-services"
import type { PaginatedResult, SortParams } from "@/lib/types/data"
import { AppError, toAppError } from "@/lib/types/errors"
import { parsePreviewState } from "@/lib/utils/preview-state"

import type {
  Report,
  ReportFilters,
  ReportStatus,
  ReportType,
} from "../types/report.types"

export const REPORT_PAGE_SIZE = 10
const DEFAULT_SORT: SortParams[] = [{ id: "createdAt", desc: true }]
const PREVIEW_ERROR = new AppError({
  code: "UNKNOWN",
  message: "Reports could not be loaded.",
})

const EMPTY_RESULT: PaginatedResult<Report> = {
  data: [],
  total: 0,
  page: 1,
  pageSize: REPORT_PAGE_SIZE,
  totalPages: 0,
}

export function useReports() {
  const services = useServices()
  const searchParams = useSearchParams()
  const previewState = parsePreviewState(searchParams.get("state"))
  const [search, setSearchValue] = React.useState("")
  const deferredSearch = React.useDeferredValue(search)
  const [type, setTypeValue] = React.useState<ReportType | undefined>()
  const [status, setStatusValue] = React.useState<ReportStatus | undefined>()
  const [page, setPageValue] = React.useState(1)
  const [sort, setSortValue] = React.useState(DEFAULT_SORT)
  const [result, setResult] =
    React.useState<PaginatedResult<Report>>(EMPTY_RESULT)
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<AppError | null>(null)
  const [refreshToken, setRefreshToken] = React.useState(0)

  React.useEffect(() => {
    let active = true

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoading(true)
    setError(null)

    services.reports
      .list(
        { search: deferredSearch, type, status },
        { page, pageSize: REPORT_PAGE_SIZE },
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
  }, [services, deferredSearch, type, status, page, sort, refreshToken])

  const setSearch = React.useCallback((value: string) => {
    setSearchValue(value)
    setPageValue(1)
  }, [])
  const setType = React.useCallback((value?: ReportType) => {
    setTypeValue(value)
    setPageValue(1)
  }, [])
  const setStatus = React.useCallback((value?: ReportStatus) => {
    setStatusValue(value)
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
    setTypeValue(undefined)
    setStatusValue(undefined)
    setPageValue(1)
  }, [])

  const emptyPreview = previewState === "empty"

  return {
    data: emptyPreview ? [] : result.data,
    total: emptyPreview ? 0 : result.total,
    isLoading: previewState ? false : isLoading,
    error: previewState === "error" ? PREVIEW_ERROR : error,
    query: {
      search,
      type,
      status,
      page,
      pageSize: REPORT_PAGE_SIZE,
      sort,
      filters: { search, type, status } satisfies ReportFilters,
    },
    pagination: {
      pageIndex: Math.max(page - 1, 0),
      pageSize: REPORT_PAGE_SIZE,
    },
    setSearch,
    setType,
    setStatus,
    setPage,
    setSort,
    refresh,
    clearFilters,
  }
}
