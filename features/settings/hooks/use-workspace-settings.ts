"use client"

import * as React from "react"

import { useServices } from "@/composition/use-services"
import { createDefaultWorkspaceSettings } from "@/features/settings/schemas/settings.schema"
import type {
  WorkspaceGeneralSettings,
  WorkspaceNotificationSettings,
  WorkspaceSecuritySettings,
  WorkspaceSettings,
} from "@/features/settings/types/settings.types"

export function useWorkspaceSettings() {
  const services = useServices()
  const [settings, setSettings] = React.useState<WorkspaceSettings>(() =>
    createDefaultWorkspaceSettings()
  )
  const [isReady, setIsReady] = React.useState(false)

  React.useEffect(() => {
    // localStorage exists only after mount, so the stored snapshot is read here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSettings(services.settings.get())
    setIsReady(true)
  }, [services])

  const updateGeneral = React.useCallback(
    (input: WorkspaceGeneralSettings, actorId?: string) => {
      const next = services.settings.updateGeneral(input, actorId)
      setSettings(next)

      return next
    },
    [services]
  )

  const updateSecurity = React.useCallback(
    (input: WorkspaceSecuritySettings, actorId?: string) => {
      const next = services.settings.updateSecurity(input, actorId)
      setSettings(next)

      return next
    },
    [services]
  )

  const updateNotifications = React.useCallback(
    (input: WorkspaceNotificationSettings, actorId?: string) => {
      const next = services.settings.updateWorkspaceNotifications(
        input,
        actorId
      )
      setSettings(next)

      return next
    },
    [services]
  )

  return {
    settings,
    isReady,
    updateGeneral,
    updateSecurity,
    updateNotifications,
  }
}
