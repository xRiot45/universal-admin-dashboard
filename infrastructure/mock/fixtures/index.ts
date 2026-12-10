import type { MockDatabaseSnapshot } from "@/infrastructure/mock/store/mock-database.types"

import { createAuditLogsFixture } from "../datasets/audit-logs.mock"
import { createFilesFixture } from "../datasets/files.mock"
import { createNotificationsFixture } from "../datasets/notifications.mock"
import { createRolesFixture } from "../datasets/roles.mock"
import { DEMO_NOW } from "../datasets/shared"
import { createSupportFixture } from "../datasets/support.mock"
import { createUsersFixture } from "../datasets/users.mock"

export { DEMO_NOW }

export function createInitialMockSnapshot(): MockDatabaseSnapshot {
  const users = createUsersFixture()
  const roles = createRolesFixture()
  const notifications = createNotificationsFixture()
  const auditLogs = createAuditLogsFixture()
  const files = createFilesFixture()
  const support = createSupportFixture()

  return {
    users,
    roles,
    notifications,
    auditLogs,
    files,
    supportTickets: support.tickets,
    supportMessages: support.messages,
    sequences: {
      users: users.length,
      roles: roles.length,
      notifications: notifications.length,
      auditLogs: auditLogs.length,
      files: files.length,
      supportTickets: support.tickets.length,
      supportMessages: support.messages.length,
    },
  }
}
