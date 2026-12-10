import type { NotificationCategory } from "./notification.types"

export interface NotificationPreferences {
  emailEnabled: boolean
  inAppEnabled: boolean
  categories: Record<NotificationCategory, boolean>
}
