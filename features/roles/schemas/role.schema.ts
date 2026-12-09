import { z } from "zod"

import { PERMISSIONS } from "../types/role.types"

const nameSchema = z.string().trim().min(2).max(60)
const descriptionSchema = z.string().trim().max(240)
const permissionSchema = z.enum(PERMISSIONS)

const permissionsSchema = z
  .array(permissionSchema)
  .min(1)
  .refine(
    (permissions) => new Set(permissions).size === permissions.length,
    "Permissions must be unique."
  )

export const roleSchema = z.strictObject({
  id: z.string().min(1),
  name: nameSchema,
  description: descriptionSchema,
  permissions: permissionsSchema,
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})

export const createRoleSchema = z.strictObject({
  name: nameSchema,
  description: descriptionSchema.default(""),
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
