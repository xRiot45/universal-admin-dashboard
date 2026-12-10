import type { NotificationPreferenceStore } from "@/features/notifications/repositories/notification-preference.store"
import { notificationPreferencesSchema } from "@/features/notifications/schemas/notification-preferences.schema"
import type { NotificationPreferences } from "@/features/notifications/types/notification-preferences.types"
import { parseWithSchema } from "@/lib/utils/validation"

export class NotificationPreferenceService {
  constructor(private readonly store: NotificationPreferenceStore) {}

  get(userId: string): NotificationPreferences {
    return this.store.load(userId)
  }

  update(
    userId: string,
    input: NotificationPreferences
  ): NotificationPreferences {
    const parsed = parseWithSchema(notificationPreferencesSchema, input)
    this.store.save(userId, parsed)

    return parsed
  }
}
