import { z } from "zod"

const nameSchema = z.string().trim().min(2).max(80)
const emailSchema = z.string().trim().toLowerCase().pipe(z.email())
const roleIdSchema = z.string().trim().min(1)

export const userStatusSchema = z.enum([
  "active",
  "inactive",
  "invited",
  "suspended",
])

export const userSchema = z.strictObject({
  id: z.string().min(1),
  name: nameSchema,
  email: emailSchema,
  roleId: roleIdSchema,
  status: userStatusSchema,
  avatar: z.string().trim().min(1).optional(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})

export const createUserSchema = z.strictObject({
  name: nameSchema,
  email: emailSchema,
  roleId: roleIdSchema,
  status: userStatusSchema.default("active"),
})

export const updateUserSchema = z
  .strictObject({
    name: nameSchema.optional(),
    email: emailSchema.optional(),
    roleId: roleIdSchema.optional(),
    status: userStatusSchema.optional(),
  })
  .refine(
    (value) => Object.values(value).some((field) => field !== undefined),
    "At least one field is required."
  )
