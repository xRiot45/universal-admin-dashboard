import type { SettingsRepository } from "@/features/settings/repositories/settings.repository"
import {
  createDefaultWorkspaceSettings,
  storedWorkspaceSettingsSchema,
} from "@/features/settings/schemas/settings.schema"
import type { WorkspaceSettings } from "@/features/settings/types/settings.types"
import { AppError } from "@/lib/types/errors"
import type { StorageLike } from "@/infrastructure/mock/persistence/persistence.types"

export const WORKSPACE_SETTINGS_STORAGE_KEY = "uad-workspace-settings-v1"

export class LocalStorageSettingsRepository implements SettingsRepository {
  constructor(private readonly storage?: StorageLike) {}

  load(): WorkspaceSettings {
    const storage = this.getStorage()

    if (!storage) {
      return createDefaultWorkspaceSettings()
    }

    let raw: string | null

    try {
      raw = storage.getItem(WORKSPACE_SETTINGS_STORAGE_KEY)
    } catch {
      return createDefaultWorkspaceSettings()
    }

    if (!raw) {
      return createDefaultWorkspaceSettings()
    }

    try {
      const parsed = storedWorkspaceSettingsSchema.safeParse(JSON.parse(raw))

      if (!parsed.success) {
        this.clear()
        return createDefaultWorkspaceSettings()
      }

      return parsed.data.data
    } catch {
      this.clear()
      return createDefaultWorkspaceSettings()
    }
  }

  save(settings: WorkspaceSettings): void {
    const storage = this.getStorage()

    if (!storage) {
      throw new AppError({
        code: "STORAGE_ERROR",
        message: "Workspace settings could not be saved.",
      })
    }

    try {
      storage.setItem(
        WORKSPACE_SETTINGS_STORAGE_KEY,
        JSON.stringify({ version: 1, data: settings })
      )
    } catch (cause) {
      throw new AppError({
        code: "STORAGE_ERROR",
        message: "Workspace settings could not be saved.",
        cause,
      })
    }
  }

  clear(): void {
    const storage = this.getStorage()

    if (!storage) {
      return
    }

    try {
      storage.removeItem(WORKSPACE_SETTINGS_STORAGE_KEY)
    } catch {
      // A blocked storage remove must not break the defaults fallback.
    }
  }

  private getStorage(): StorageLike | null {
    if (this.storage) {
      return this.storage
    }

    if (typeof window === "undefined") {
      return null
    }

    try {
      return window.localStorage
    } catch {
      return null
    }
  }
}
