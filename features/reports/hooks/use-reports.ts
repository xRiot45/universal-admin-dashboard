"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import type { SortingState } from "@tanstack/react-table"

import { useServices } from "@/composition/use-services"
import { AppError, toAppError } from "@/lib/types/errors"
import { fetchAllPages } from "@/lib/utils/fetch-all-pages"
import { parsePreviewState } from "@/lib/utils/preview-state"

import type {
  Report,
  ReportFilters,
  ReportStatus,
  ReportType,
} from "../types/report.types"
import {
  REPORT_DEFAULT_SORT,
  filterReports,
  sortReports,
} from "../utils/report-filter"

const PREVIEW_ERROR = new AppError({
  code: "UNKNOWN",
  message: "Reports could not be loaded.",
})

export function useReports() {
  const services = useServices()
  const searchParams = useSearchParams()
  const previewState = parsePreviewState(searchParams.get("state"))
  const [search, setSearchValue] = React.useState("")
  const deferredSearch = React.useDeferredValue(search)
  const [type, setTypeValue] = React.useState<ReportType | undefined>()
  const [status, setStatusValue] = React.useState<ReportStatus | undefined>()
  const [sorting, setSorting] = React.useState<SortingState>(
    REPORT_DEFAULT_SORT.map((entry) => ({ id: entry.id, desc: entry.desc }))
  )
  const [reports, setReports] = React.useState<Report[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<AppError | null>(null)
  const [refreshToken, setRefreshToken] = React.useState(0)

  React.useEffect(() => {
    let active = true

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoading(true)
    setError(null)

    fetchAllPages((pagination) =>
      services.reports.list({}, pagination, REPORT_DEFAULT_SORT)
    )
      .then((result) => {
        if (active) {
          setReports(result)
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
  }, [services, refreshToken])

  const setSearch = React.useCallback((value: string) => {
    setSearchValue(value)
  }, [])
  const setType = React.useCallback((value?: ReportType) => {
    setTypeValue(value)
  }, [])
  const setStatus = React.useCallback((value?: ReportStatus) => {
    setStatusValue(value)
  }, [])
  const refresh = React.useCallback(() => {
    setRefreshToken((token) => token + 1)
  }, [])
  const clearFilters = React.useCallback(() => {
    setSearchValue("")
    setTypeValue(undefined)
    setStatusValue(undefined)
  }, [])
  const clearSorting = React.useCallback(() => {
    setSorting([])
  }, [])

  const filteredRows = React.useMemo(
    () =>
      filterReports(reports, {
        search: deferredSearch,
        type,
        status,
      }),
    [deferredSearch, reports, status, type]
  )
  const exportRows = React.useMemo(
    () =>
      sortReports(
        filteredRows,
        sorting.map((entry) => ({ id: entry.id, desc: entry.desc }))
      ),
    [filteredRows, sorting]
  )

  const emptyPreview = previewState === "empty"
  const data = emptyPreview ? [] : filteredRows

  return {
    data,
    exportRows: emptyPreview ? [] : exportRows,
    total: data.length,
    isLoading: previewState ? false : isLoading,
    error: previewState === "error" ? PREVIEW_ERROR : error,
    query: {
      search,
      type,
      status,
      sorting,
      filters: { search, type, status } satisfies ReportFilters,
    },
    sorting,
    setSearch,
    setType,
    setStatus,
    setSorting,
    clearSorting,
    refresh,
    clearFilters,
  }
}
