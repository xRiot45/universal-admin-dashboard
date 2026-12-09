import { z } from "zod"

const hrefSchema = z
  .string()
  .trim()
  .min(1)
  .refine(
    (value) => value.startsWith("/") || z.url().safeParse(value).success,
    "href must be an internal path or a valid URL."
  )

export const notificationCategorySchema = z.enum([
  "system",
  "account",
  "billing",
  "security",
  "support",
])

export const notificationSchema = z.strictObject({
  id: z.string().min(1),
  userId: z.string().min(1),
  category: notificationCategorySchema,
  title: z.string().trim().min(1).max(120),
  message: z.string().trim().min(1).max(500),
  read: z.boolean(),
  readAt: z.iso.datetime().optional(),
  href: hrefSchema.optional(),
  createdAt: z.iso.datetime(),
})
