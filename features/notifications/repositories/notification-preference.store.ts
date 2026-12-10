import type { NotificationPreferences } from "../types/notification-preferences.types"

export interface NotificationPreferenceStore {
  load(userId: string): NotificationPreferences
  save(userId: string, preferences: NotificationPreferences): void
  clear(userId: string): void
}
