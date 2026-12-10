import { z } from "zod"

import { PERMISSIONS, ROLE_KEYS } from "../types/role.types"

const nameSchema = z.string().trim().min(2).max(60)
const descriptionSchema = z.string().trim().max(240)
const permissionSchema = z.enum(PERMISSIONS)
const roleKeySchema = z.enum(ROLE_KEYS)

const permissionsSchema = z
  .array(permissionSchema)
  .min(1)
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

export const updateRoleSchema = z
  .strictObject({
    key: roleKeySchema.optional(),
    name: nameSchema.optional(),
    description: descriptionSchema.optional(),
    permissions: permissionsSchema.optional(),
  })
  .refine(
    (value) => Object.values(value).some((field) => field !== undefined),
    "At least one field is required."
  )
