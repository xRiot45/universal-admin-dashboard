import { z } from "zod"

import { auditLogSchema } from "@/features/audit-logs/schemas/audit-log.schema"
import { fileSchema } from "@/features/files/schemas/file.schema"
import { notificationSchema } from "@/features/notifications/schemas/notification.schema"
import { roleSchema } from "@/features/roles/schemas/role.schema"
import {
  supportMessageSchema,
  supportTicketSchema,
} from "@/features/support/schemas/support.schema"
import { userSchema } from "@/features/users/schemas/user.schema"
import type { MockDatabaseSnapshot } from "@/infrastructure/mock/store/mock-database.types"

export const mockDatabaseSnapshotSchema = z.strictObject({
  users: z.array(userSchema),
  roles: z.array(roleSchema),
  notifications: z.array(notificationSchema),
  auditLogs: z.array(auditLogSchema),
  files: z.array(fileSchema),
  supportTickets: z.array(supportTicketSchema),
  supportMessages: z.array(supportMessageSchema),
  sequences: z.strictObject({
    users: z.number().int().nonnegative(),
    roles: z.number().int().nonnegative(),
    notifications: z.number().int().nonnegative(),
    auditLogs: z.number().int().nonnegative(),
    files: z.number().int().nonnegative(),
    supportTickets: z.number().int().nonnegative(),
    supportMessages: z.number().int().nonnegative(),
  }),
})

export const storedMockSnapshotSchema = z.strictObject({
  version: z.literal(1),
  savedAt: z.iso.datetime(),
  data: mockDatabaseSnapshotSchema,
})

export function serializeStoredSnapshot(
  snapshot: MockDatabaseSnapshot
): string {
  return JSON.stringify({
    version: 1,
    savedAt: new Date().toISOString(),
    data: snapshot,
  })
}
