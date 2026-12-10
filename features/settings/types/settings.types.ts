import type { NotificationCategory } from "@/features/notifications"

export interface WorkspaceGeneralSettings {
  appName: string
  appDescription: string
  logoUrl?: string
  locale: "en-US" | "id-ID"
  timezone: "UTC" | "Asia/Jakarta"
  dateFormat: "MMM d, yyyy" | "dd MMM yyyy" | "yyyy-MM-dd"
}

export interface WorkspaceSecuritySettings {
  passwordMinLength: number
  requireTwoFactor: boolean
}

export interface WorkspaceNotificationSettings {
  emailEnabled: boolean
  inAppEnabled: boolean
  categories: Record<NotificationCategory, boolean>
}

export interface WorkspaceSettings {
  general: WorkspaceGeneralSettings
  security: WorkspaceSecuritySettings
  notifications: WorkspaceNotificationSettings
}
