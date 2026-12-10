import { z } from "zod"

import { APP_META } from "@/lib/config/app-meta"
import type {
  WorkspaceGeneralSettings,
  WorkspaceNotificationSettings,
  WorkspaceSecuritySettings,
  WorkspaceSettings,
} from "../types/settings.types"

export const generalSettingsSchema = z.strictObject({
  appName: z.string().trim().min(1).max(60),
  appDescription: z.string().trim().max(200),
  logoUrl: z.url().optional(),
  locale: z.enum(["en-US", "id-ID"]),
  timezone: z.enum(["UTC", "Asia/Jakarta"]),
  dateFormat: z.enum(["MMM d, yyyy", "dd MMM yyyy", "yyyy-MM-dd"]),
})

export const securitySettingsSchema = z.strictObject({
  passwordMinLength: z
    .number()
    .int("Use a whole number.")
    .min(8, "Minimum length is 8.")
    .max(72, "Maximum length is 72."),
  requireTwoFactor: z.boolean(),
})

export const notificationSettingsSchema = z.strictObject({
  emailEnabled: z.boolean(),
  inAppEnabled: z.boolean(),
  categories: z.strictObject({
    system: z.boolean(),
    account: z.boolean(),
    billing: z.boolean(),
    security: z.boolean(),
    support: z.boolean(),
  }),
})

export const workspaceSettingsSchema = z.strictObject({
  general: generalSettingsSchema,
  security: securitySettingsSchema,
  notifications: notificationSettingsSchema,
})

export const generalSettingsFormSchema = generalSettingsSchema.extend({
  logoUrl: z.union([z.url(), z.literal("")]).optional(),
})

export const storedWorkspaceSettingsSchema = z.strictObject({
  version: z.literal(1),
  data: workspaceSettingsSchema,
})

export const DEFAULT_GENERAL_SETTINGS: WorkspaceGeneralSettings = {
  appName: APP_META.name,
  appDescription: APP_META.description,
  locale: "en-US",
  timezone: "UTC",
  dateFormat: "MMM d, yyyy",
}

export const DEFAULT_SECURITY_SETTINGS: WorkspaceSecuritySettings = {
  passwordMinLength: 8,
  requireTwoFactor: false,
}

export const DEFAULT_NOTIFICATION_SETTINGS: WorkspaceNotificationSettings = {
  emailEnabled: true,
  inAppEnabled: true,
  categories: {
    system: true,
    account: true,
    billing: true,
    security: true,
    support: true,
  },
}

export const DEFAULT_WORKSPACE_SETTINGS: WorkspaceSettings = {
  general: DEFAULT_GENERAL_SETTINGS,
  security: DEFAULT_SECURITY_SETTINGS,
  notifications: DEFAULT_NOTIFICATION_SETTINGS,
}

export function createDefaultWorkspaceSettings(): WorkspaceSettings {
  return structuredClone(DEFAULT_WORKSPACE_SETTINGS)
}
