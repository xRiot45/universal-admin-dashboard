import { describe, expect, it } from "vitest"

import {
  createDefaultWorkspaceSettings,
  workspaceSettingsSchema,
} from "@/features/settings/schemas/settings.schema"
import { SettingsService } from "@/features/settings/services/settings.service"
import type { SettingsRepository } from "@/features/settings/repositories/settings.repository"
import type { WorkspaceSettings } from "@/features/settings/types/settings.types"

class MemorySettingsRepository implements SettingsRepository {
  value: WorkspaceSettings
  failSave = false

  constructor(initial: WorkspaceSettings) {
    this.value = initial
  }

  load(): WorkspaceSettings {
    return structuredClone(this.value)
  }

  save(settings: WorkspaceSettings): void {
    if (this.failSave) {
      throw new Error("Storage unavailable.")
    }

    this.value = structuredClone(settings)
  }

  clear(): void {
    this.value = createDefaultWorkspaceSettings()
  }
}

describe("workspace settings schema", () => {
  it("provides defaults from the application meta", () => {
    const defaults = createDefaultWorkspaceSettings()

    expect(defaults.general.appName).toBe("Universal Admin Dashboard")
    expect(defaults.security.passwordMinLength).toBe(8)
    expect(defaults.notifications.categories.billing).toBe(true)
    expect(workspaceSettingsSchema.safeParse(defaults).success).toBe(true)
  })

  it("rejects invalid payloads", () => {
    const defaults = createDefaultWorkspaceSettings()
    const invalid = {
      ...defaults,
      security: { passwordMinLength: 4, requireTwoFactor: false },
    }

    expect(workspaceSettingsSchema.safeParse(invalid).success).toBe(false)
    expect(
      workspaceSettingsSchema.safeParse({
        ...defaults,
        general: { ...defaults.general, locale: "fr-FR" },
      }).success
    ).toBe(false)
  })

  it("merges one section without dropping the others", () => {
    const repository = new MemorySettingsRepository(
      createDefaultWorkspaceSettings()
    )
    const service = new SettingsService(repository)

    service.updateGeneral(
      { ...repository.value.general, appName: "Ops Console" },
      "usr_0001"
    )

    const updated = service.get()

    expect(updated.general.appName).toBe("Ops Console")
    expect(updated.security.passwordMinLength).toBe(8)
    expect(updated.notifications.inAppEnabled).toBe(true)
  })

  it("surfaces a storage error and keeps the previous value", () => {
    const repository = new MemorySettingsRepository(
      createDefaultWorkspaceSettings()
    )
    const service = new SettingsService(repository)
    repository.failSave = true

    expect(() =>
      service.updateSecurity(
        { passwordMinLength: 12, requireTwoFactor: true },
        "usr_0001"
      )
    ).toThrow()

    expect(service.get().security.passwordMinLength).toBe(8)
  })
})
