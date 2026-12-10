import { z } from "zod"

import { PERMISSIONS } from "@/features/roles"
import { roleKeySchema } from "@/features/roles/schemas/role.schema"

const uniqueList = <T>(values: T[]) => new Set(values).size === values.length

export const authUserSchema = z.strictObject({
  id: z.string().min(1),
  name: z.string().min(1),
  email: z.email(),
  avatar: z.string().min(1).optional(),
  roles: z
    .array(roleKeySchema)
    .min(1)
    .refine(uniqueList, "Roles must be unique."),
  roleLabel: z.string().min(1),
  permissions: z
    .array(z.enum(PERMISSIONS))
    .min(1)
    .refine(uniqueList, "Permissions must be unique."),
})

export const authSessionSchema = z.strictObject({
  version: z.literal(1),
  user: authUserSchema,
  issuedAt: z.iso.datetime(),
  expiresAt: z.iso.datetime(),
})
