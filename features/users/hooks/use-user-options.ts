"use client"

import * as React from "react"

import { useServices } from "@/composition/use-services"
import { toAppError } from "@/lib/types/errors"
import type { AppError } from "@/lib/types/errors"

export interface UserOption {
  id: string
  name: string
  email: string
}

export function useUserOptions() {
  const services = useServices()
  const [users, setUsers] = React.useState<UserOption[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<AppError | null>(null)

  React.useEffect(() => {
    let active = true

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoading(true)

    services.users
      .list({}, { page: 1, pageSize: 100 }, [{ id: "name", desc: false }])
      .then((result) => {
        if (active) {
          setUsers(
            result.data.map((user) => ({
              id: user.id,
              name: user.name,
              email: user.email,
            }))
          )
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

  const userById = React.useMemo(
    () => new Map(users.map((user) => [user.id, user])),
    [users]
  )

  return { users, userById, isLoading, error }
}
