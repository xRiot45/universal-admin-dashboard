"use client"

import * as React from "react"

import { useServices } from "@/composition/use-services"
import { useAuth } from "@/features/auth"
import type { PaginatedResult, SortParams } from "@/lib/types/data"
import { toAppError } from "@/lib/types/errors"
import type { AppError } from "@/lib/types/errors"

import type {
  Notification,
  NotificationCategory,
} from "../types/notification.types"
import { subscribeNotificationsChanged } from "../utils/notification-events"

export const NOTIFICATION_PAGE_SIZE = 10
const DEFAULT_SORT: SortParams[] = [{ id: "createdAt", desc: true }]

const EMPTY_RESULT: PaginatedResult<Notification> = {
  data: [],
  total: 0,
  page: 1,
  pageSize: NOTIFICATION_PAGE_SIZE,
  totalPages: 0,
}

export function useNotifications() {
  const services = useServices()
  const { user } = useAuth()
  const [search, setSearchValue] = React.useState("")
  const deferredSearch = React.useDeferredValue(search)
  const [category, setCategoryValue] = React.useState<
    NotificationCategory | undefined
  >()
  const [read, setReadValue] = React.useState<boolean | undefined>()
  const [page, setPageValue] = React.useState(1)
  const [sort] = React.useState<SortParams[]>(DEFAULT_SORT)
  const [result, setResult] =
    React.useState<PaginatedResult<Notification>>(EMPTY_RESULT)
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<AppError | null>(null)
  const [refreshToken, setRefreshToken] = React.useState(0)

  React.useEffect(() => {
    let active = true

    if (!user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsLoading(false)
      return () => {
        active = false
      }
    }

    setIsLoading(true)
    setError(null)

    services.notifications
      .list(
        { userId: user.id, search: deferredSearch, category, read },
        { page, pageSize: NOTIFICATION_PAGE_SIZE },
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
  }, [services, user, deferredSearch, category, read, page, sort, refreshToken])

  const refresh = React.useCallback(() => {
    setRefreshToken((token) => token + 1)
  }, [])

  React.useEffect(() => subscribeNotificationsChanged(refresh), [refresh])

  const setSearch = React.useCallback((value: string) => {
    setSearchValue(value)
    setPageValue(1)
  }, [])

  const setCategory = React.useCallback((value?: NotificationCategory) => {
    setCategoryValue(value)
    setPageValue(1)
  }, [])

  const setRead = React.useCallback((value?: boolean) => {
    setReadValue(value)
    setPageValue(1)
  }, [])

  const setPage = React.useCallback((value: number) => {
    setPageValue(value)
  }, [])

  const clearFilters = React.useCallback(() => {
    setSearchValue("")
    setCategoryValue(undefined)
    setReadValue(undefined)
    setPageValue(1)
  }, [])

  const setSort = React.useCallback(() => {
    // Notification order is intentionally fixed to newest first.
  }, [])

  return {
    data: result.data,
    total: result.total,
    isLoading,
    error,
    query: { search, category, read, page, sort },
    pagination: {
      pageIndex: Math.max(page - 1, 0),
      pageSize: NOTIFICATION_PAGE_SIZE,
    },
    setSearch,
    setCategory,
    setRead,
    setPage,
    setSort,
    clearFilters,
    refresh,
  }
}
