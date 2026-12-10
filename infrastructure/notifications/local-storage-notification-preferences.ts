import type { NotificationPreferenceStore } from "@/features/notifications/repositories/notification-preference.store"
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  notificationPreferencesSchema,
  storedNotificationPreferencesSchema,
} from "@/features/notifications/schemas/notification-preferences.schema"
import type { NotificationPreferences } from "@/features/notifications/types/notification-preferences.types"
import { AppError } from "@/lib/types/errors"
import type { StorageLike } from "@/infrastructure/mock/persistence/persistence.types"

export const NOTIFICATION_PREFERENCES_STORAGE_KEY =
  "uad-notification-preferences-v1"

export class LocalStorageNotificationPreferences implements NotificationPreferenceStore {
  constructor(private readonly storage?: StorageLike) {}

  load(userId: string): NotificationPreferences {
    const users = this.readUsers()
    const stored = users[userId]
    const parsed = notificationPreferencesSchema.safeParse(stored)

    return parsed.success
      ? parsed.data
      : structuredClone(DEFAULT_NOTIFICATION_PREFERENCES)
  }

  save(userId: string, preferences: NotificationPreferences): void {
    const storage = this.getStorage()

    if (!storage) {
      throw new AppError({
        code: "STORAGE_ERROR",
        message: "Notification preferences could not be saved.",
      })
    }

    const users = this.readUsers()
    users[userId] = preferences

    try {
      storage.setItem(
        NOTIFICATION_PREFERENCES_STORAGE_KEY,
        JSON.stringify({ version: 1, users })
      )
    } catch (cause) {
      throw new AppError({
        code: "STORAGE_ERROR",
        message: "Notification preferences could not be saved.",
        cause,
      })
    }
  }

  clear(userId: string): void {
    const storage = this.getStorage()

    if (!storage) {
      return
    }

    const users = this.readUsers()
    delete users[userId]

    try {
      storage.setItem(
        NOTIFICATION_PREFERENCES_STORAGE_KEY,
        JSON.stringify({ version: 1, users })
      )
    } catch {
      // A blocked storage write must not break preference reset.
    }
  }

  private readUsers(): Record<string, unknown> {
    const storage = this.getStorage()

    if (!storage) {
      return {}
    }

    let raw: string | null

    try {
      raw = storage.getItem(NOTIFICATION_PREFERENCES_STORAGE_KEY)
    } catch {
      return {}
    }

    if (!raw) {
      return {}
    }

    try {
      const payload = storedNotificationPreferencesSchema.safeParse(
        JSON.parse(raw)
      )

      return payload.success ? { ...payload.data.users } : {}
    } catch {
      return {}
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
