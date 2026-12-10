"use client"

import * as React from "react"

import { useServices } from "@/composition/use-services"
import { toAppError } from "@/lib/types/errors"
import type { AppError } from "@/lib/types/errors"

import type { Role } from "../types/role.types"

export function useRole(id: string) {
  const services = useServices()
  const [role, setRole] = React.useState<Role | null>(null)
  const [userCount, setUserCount] = React.useState(0)
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<AppError | null>(null)
  const [refreshToken, setRefreshToken] = React.useState(0)

  React.useEffect(() => {
    let active = true

    if (!id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsLoading(false)
      return () => {
        active = false
      }
    }

    setIsLoading(true)
    setError(null)

    Promise.all([services.roles.getById(id), services.roles.getUserCount(id)])
      .then(([response, count]) => {
        if (active) {
          setRole(response)
          setUserCount(count)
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

  return { role, userCount, isLoading, error, refresh }
}
