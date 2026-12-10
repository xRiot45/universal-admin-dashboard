import type { AuditLog } from "@/features/audit-logs/types/audit-log.types"
import type { FileItem } from "@/features/files/types/file.types"
import type { Notification } from "@/features/notifications/types/notification.types"
import type { Role } from "@/features/roles/types/role.types"
import type {
  SupportMessage,
  SupportTicket,
} from "@/features/support/types/support.types"
import type { User } from "@/features/users/types/user.types"

export type MockCollectionName =
  | "users"
  | "roles"
  | "notifications"
  | "auditLogs"
  | "files"
  | "supportTickets"
  | "supportMessages"

export interface MockDatabaseSnapshot {
  users: User[]
  roles: Role[]
  notifications: Notification[]
  auditLogs: AuditLog[]
  files: FileItem[]
  supportTickets: SupportTicket[]
  supportMessages: SupportMessage[]
  sequences: Record<MockCollectionName, number>
}
