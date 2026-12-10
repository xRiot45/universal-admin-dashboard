"use client"

import * as React from "react"

import { useServices } from "@/composition/use-services"
import { toAppError } from "@/lib/types/errors"
import type { AppError } from "@/lib/types/errors"

import type { SupportTicketDetail } from "../types/support.types"

export function useSupportTicket(id: string) {
  const services = useServices()
  const [ticket, setTicket] = React.useState<SupportTicketDetail | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<AppError | null>(null)
  const [refreshToken, setRefreshToken] = React.useState(0)

  React.useEffect(() => {
    let active = true

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoading(true)
    setError(null)

    services.support
      .getById(id)
      .then((response) => {
        if (active) {
          setTicket(response)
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
  }, [services, id, refreshToken])

  const refresh = React.useCallback(() => {
    setRefreshToken((token) => token + 1)
  }, [])

  return { ticket, isLoading, error, refresh }
}
