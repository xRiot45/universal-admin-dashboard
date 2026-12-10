import { z } from "zod"

import { PERMISSIONS, ROLE_KEYS } from "../types/role.types"
import type { CustomRoleKey } from "../types/role.types"

const nameSchema = z
  .string()
  .trim()
  .min(2, "Role name must be at least 2 characters.")
  .max(60, "Role name must be 60 characters or fewer.")
const descriptionSchema = z
  .string()
  .trim()
  .max(240, "Description must be 240 characters or fewer.")
const permissionSchema = z.enum(PERMISSIONS)

export const customRoleKeySchema = z.custom<CustomRoleKey>(
  (value) =>
    typeof value === "string" &&
    value.length >= 8 &&
    value.length <= 64 &&
    /^custom_[a-z0-9]+(?:_[a-z0-9]+)*$/.test(value),
  "Invalid custom role key."
)

export const roleKeySchema = z.union([z.enum(ROLE_KEYS), customRoleKeySchema])

const permissionsSchema = z
  .array(permissionSchema)
  .min(1, "Select at least one permission.")
  .refine(
    (permissions) => new Set(permissions).size === permissions.length,
    "Permissions must be unique."
  )

export const roleSchema = z.strictObject({
  id: z.string().min(1),
  key: roleKeySchema,
  name: nameSchema,
  description: descriptionSchema,
  permissions: permissionsSchema,
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})

export const createRoleSchema = z.strictObject({
  key: roleKeySchema,
  name: nameSchema,
  description: descriptionSchema.default(""),
  permissions: permissionsSchema,
})

export const createCustomRoleSchema = z.strictObject({
  name: nameSchema,
  description: descriptionSchema.default(""),
  permissions: permissionsSchema,
})

export const roleFormSchema = z.strictObject({
  name: nameSchema,
  description: descriptionSchema,
  permissions: permissionsSchema,
})

export const updateRoleSchema = z
  .strictObject({
    name: nameSchema.optional(),
    description: descriptionSchema.optional(),
    permissions: permissionsSchema.optional(),
  })
  .refine(
    (value) => Object.values(value).some((field) => field !== undefined),
    "At least one field is required."
  )
