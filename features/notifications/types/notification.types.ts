export type NotificationCategory =
  "system" | "account" | "billing" | "security" | "support"

export interface Notification {
  id: string
  userId: string
  category: NotificationCategory
  title: string
  message: string
  read: boolean
  readAt?: string
  href?: string
  createdAt: string
}

export interface NotificationFilters {
  search?: string
  userId?: string
  category?: NotificationCategory
  read?: boolean
}

export interface CreateNotificationInput {
  userId: string
  category: NotificationCategory
  title: string
  message: string
  href?: string
}
