export type {
  CreateNotificationInput,
  Notification,
  NotificationCategory,
  NotificationFilters,
} from "./types/notification.types"
export type { NotificationPreferences } from "./types/notification-preferences.types"
export type { NotificationRepository } from "./repositories/notification.repository"
export type { NotificationPreferenceStore } from "./repositories/notification-preference.store"
export { NotificationService } from "./services/notification.service"
export { NotificationPreferenceService } from "./services/notification-preference.service"
export {
  notificationCategorySchema,
  notificationSchema,
} from "./schemas/notification.schema"
export {
  DEFAULT_NOTIFICATION_PREFERENCES,
  notificationPreferencesSchema,
  storedNotificationPreferencesSchema,
} from "./schemas/notification-preferences.schema"
export {
  emitNotificationsChanged,
  NOTIFICATIONS_CHANGED_EVENT,
  subscribeNotificationsChanged,
} from "./utils/notification-events"
