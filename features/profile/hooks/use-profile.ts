"use client"

import * as React from "react"

import { useServices } from "@/composition/use-services"
import { useAuth } from "@/features/auth"
import type {
  ProfileData,
  ProfileUpdateResult,
  UpdateProfileInput,
} from "@/features/profile/types/profile.types"
import { toAppError } from "@/lib/types/errors"
import type { AppError } from "@/lib/types/errors"

export function useProfile() {
  const services = useServices()
  const { user, updateUser } = useAuth()
  const [profile, setProfile] = React.useState<ProfileData | null>(null)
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

    services.profile
      .getProfile(user.id)
      .then((response) => {
        if (active) {
          setProfile(response)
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
  }, [services, user, refreshToken])

  const updateProfile = React.useCallback(
    async (input: UpdateProfileInput): Promise<ProfileUpdateResult> => {
      if (!user) {
        throw new Error("No active user.")
      }

      const result = await services.profile.updateProfile(user.id, input)
      const role =
        profile?.role ?? (await services.roles.getById(result.user.roleId))

      updateUser(result.authUser)
      setProfile({ user: result.user, role })

      return result
    },
    [profile?.role, services, updateUser, user]
  )

  const refresh = React.useCallback(() => {
    setRefreshToken((token) => token + 1)
  }, [])

  return { profile, isLoading, error, updateProfile, refresh }
}
