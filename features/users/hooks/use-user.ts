"use client"

import * as React from "react"

import { useServices } from "@/composition/use-services"
import { toAppError } from "@/lib/types/errors"
import type { AppError } from "@/lib/types/errors"

import type { User } from "../types/user.types"

export function useUser(id: string) {
  const services = useServices()
  const [user, setUser] = React.useState<User | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<AppError | null>(null)
  const [refreshToken, setRefreshToken] = React.useState(0)

  React.useEffect(() => {
    let active = true

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoading(true)
    setError(null)

    services.users
      .getById(id)
      .then((response) => {
        if (active) {
          setUser(response)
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

  return { user, isLoading, error, refresh }
}
