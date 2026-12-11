"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import type { SortingState } from "@tanstack/react-table"

import { useServices } from "@/composition/use-services"
import type { PaginatedResult, SortParams } from "@/lib/types/data"
import { AppError, toAppError } from "@/lib/types/errors"
import { parsePreviewState } from "@/lib/utils/preview-state"

import type { AuditLog } from "../types/audit-log.types"

export const AUDIT_PAGE_SIZE = 10
const DEFAULT_SORT: SortParams[] = [{ id: "createdAt", desc: true }]
const PREVIEW_ERROR = new AppError({
  code: "UNKNOWN",
  message: "Audit logs could not be loaded.",
})
const EMPTY_RESULT: PaginatedResult<AuditLog> = {
  data: [],
  total: 0,
  page: 1,
  pageSize: AUDIT_PAGE_SIZE,
  totalPages: 0,
}

export function useAuditLogs() {
  const services = useServices()
  const searchParams = useSearchParams()
  const previewState = parsePreviewState(searchParams.get("state"))
  const [search, setSearchValue] = React.useState("")
  const deferredSearch = React.useDeferredValue(search)
  const [actions, setActionsValue] = React.useState<string[]>([])
  const [entityType, setEntityValue] = React.useState<string | undefined>()
  const [actorIds, setActorIdsValue] = React.useState<string[]>([])
  const [from, setFromValue] = React.useState("")
  const [to, setToValue] = React.useState("")
  const [page, setPageValue] = React.useState(1)
  const [sort, setSortValue] = React.useState(DEFAULT_SORT)
  const [result, setResult] =
    React.useState<PaginatedResult<AuditLog>>(EMPTY_RESULT)
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<AppError | null>(null)
  const [refreshToken, setRefreshToken] = React.useState(0)

  React.useEffect(() => {
    let active = true

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoading(true)
    setError(null)

    services.auditLogs
      .list(
        {
          search: deferredSearch,
          action: actions,
          entityType,
          actorId: actorIds,
          from: from || undefined,
          to: to ? `${to}T23:59:59.999Z` : undefined,
        },
        { page, pageSize: AUDIT_PAGE_SIZE },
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
    actions,
    entityType,
    actorIds,
    from,
    to,
    page,
    sort,
    refreshToken,
  ])

  const update = React.useCallback((callback: () => void) => {
    callback()
    setPageValue(1)
  }, [])

  const setSearch = React.useCallback(
    (value: string) => update(() => setSearchValue(value)),
    [update]
  )
  const setActions = React.useCallback(
    (value: string[]) => update(() => setActionsValue(value)),
    [update]
  )
  const setEntityType = React.useCallback(
    (value?: string) => update(() => setEntityValue(value)),
    [update]
  )
  const setActorIds = React.useCallback(
    (value: string[]) => update(() => setActorIdsValue(value)),
    [update]
  )
  const setFrom = React.useCallback(
    (value: string) => update(() => setFromValue(value)),
    [update]
  )
  const setTo = React.useCallback(
    (value: string) => update(() => setToValue(value)),
    [update]
  )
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
    setActionsValue([])
    setEntityValue(undefined)
    setActorIdsValue([])
    setFromValue("")
    setToValue("")
    setPageValue(1)
  }, [])

  const emptyPreview = previewState === "empty"

  return {
    data: emptyPreview ? [] : result.data,
    total: emptyPreview ? 0 : result.total,
    isLoading: previewState ? false : isLoading,
    error: previewState === "error" ? PREVIEW_ERROR : error,
    query: { search, actions, entityType, actorIds, from, to, page, sort },
    pagination: { pageIndex: Math.max(page - 1, 0), pageSize: AUDIT_PAGE_SIZE },
    setSearch,
    setActions,
    setEntityType,
    setActorIds,
    setFrom,
    setTo,
    setPage,
    setSort,
    refresh,
    clearFilters,
  }
}
