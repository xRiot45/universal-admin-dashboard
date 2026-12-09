import type { AuditLog } from "@/features/audit-logs/types/audit-log.types"
import type { Notification } from "@/features/notifications/types/notification.types"
import type { Role } from "@/features/roles/types/role.types"
import type { User } from "@/features/users/types/user.types"

export type MockCollectionName =
  "users" | "roles" | "notifications" | "auditLogs"

export interface MockDatabaseSnapshot {
  users: User[]
  roles: Role[]
  notifications: Notification[]
  auditLogs: AuditLog[]
  sequences: Record<MockCollectionName, number>
}
