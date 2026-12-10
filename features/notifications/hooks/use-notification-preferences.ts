"use client"

import * as React from "react"

import { useServices } from "@/composition/use-services"
import { useAuth } from "@/features/auth"
import type { NotificationPreferences } from "@/features/notifications/types/notification-preferences.types"
import { isAppError } from "@/lib/types/errors"

export function useNotificationPreferences() {
  const services = useServices()
  const { user } = useAuth()
  const [preferences, setPreferences] =
    React.useState<NotificationPreferences | null>(null)

  React.useEffect(() => {
    if (user) {
      // Preferences live in localStorage and are read after mount.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPreferences(services.notificationPreferences.get(user.id))
    }
  }, [services, user])

  const save = React.useCallback(
    (next: NotificationPreferences) => {
      if (!user) {
        return
      }

      const saved = services.notificationPreferences.update(user.id, next)
      setPreferences(saved)

      return saved
    },
    [services, user]
  )

  return {
    preferences,
    save,
    error: (cause: unknown) =>
      isAppError(cause)
        ? cause.message
        : "Notification preferences could not be saved.",
  }
}
