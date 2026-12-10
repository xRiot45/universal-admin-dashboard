import { z } from "zod"

export const notificationPreferencesSchema = z.strictObject({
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

export const storedNotificationPreferencesSchema = z.strictObject({
  version: z.literal(1),
  users: z.record(z.string(), z.unknown()),
})

export const DEFAULT_NOTIFICATION_PREFERENCES = {
  emailEnabled: true,
  inAppEnabled: true,
  categories: {
    system: true,
    account: true,
    billing: true,
    security: true,
    support: true,
  },
} as const
