import { describe, expect, it } from "vitest"

import { SettingsService } from "@/features/settings/services/settings.service"
import { LocalStorageSettingsRepository } from "@/infrastructure/settings/local-storage-settings.repository"
import { WORKSPACE_SETTINGS_STORAGE_KEY } from "@/infrastructure/settings/local-storage-settings.repository"

import {
  createCoreServices,
  FakeStorage,
  flushPromises,
} from "../../helpers/core-services"

function createSettingsService(
  storage = new FakeStorage(),
  core = createCoreServices()
) {
  const repository = new LocalStorageSettingsRepository(storage)
  const service = new SettingsService(repository, core.repositories.auditLogs)

  return { service, core, storage }
}

describe("settings integration", () => {
  it("loads defaults and merges a section", () => {
    const { service } = createSettingsService()
    const defaults = service.get()

    const next = service.updateSecurity({
      passwordMinLength: 14,
      requireTwoFactor: true,
    })

    expect(defaults.security.passwordMinLength).toBe(8)
    expect(next.security.passwordMinLength).toBe(14)
    expect(next.general.appName).toBe(defaults.general.appName)
  })

  it("records an audit log when an actor saves settings", async () => {
    const { service, core, storage } = createSettingsService()

    service.updateGeneral(
      {
        ...service.get().general,
        appName: "Ops Console",
      },
      "usr_0001"
    )
    await flushPromises()

    const audits = await core.auditLogService.list(
      { action: ["settings.updated"] },
      { page: 1, pageSize: 10 }
    )

    expect(audits.data[0]).toMatchObject({
      actorId: "usr_0001",
      entityType: "settings",
      entityId: "general",
    })
    expect(storage.getItem(WORKSPACE_SETTINGS_STORAGE_KEY)).toContain(
      "Ops Console"
    )
  })

  it("does not create a notification for settings", async () => {
    const { service, core } = createSettingsService()
    const before = core.database.getSnapshot().notifications.length

    service.updateWorkspaceNotifications(
      {
        ...service.get().notifications,
        emailEnabled: false,
      },
      "usr_0001"
    )
    await flushPromises()

    expect(core.database.getSnapshot().notifications.length).toBe(before)
  })

  it("falls back to defaults for an invalid stored payload", () => {
    const storage = new FakeStorage()
    storage.setItem(WORKSPACE_SETTINGS_STORAGE_KEY, "{not-json")

    const { service } = createSettingsService(storage)

    expect(service.get().general.appName).toBe("Universal Admin Dashboard")
    expect(storage.getItem(WORKSPACE_SETTINGS_STORAGE_KEY)).toBeNull()
  })

  it("surfaces a storage error when saving fails", () => {
    const storage = new FakeStorage()
    const { service } = createSettingsService(storage)
    const current = service.get()
    storage.failWrites = true

    expect(() =>
      service.updateGeneral({ ...current.general, appName: "Blocked" })
    ).toThrow(/could not be saved/i)
  })
})
