import type { MockDatabaseSnapshot } from "@/infrastructure/mock/store/mock-database.types"

import { createAuditLogsFixture } from "../datasets/audit-logs.mock"
import { createNotificationsFixture } from "../datasets/notifications.mock"
import { createRolesFixture } from "../datasets/roles.mock"
import { DEMO_NOW } from "../datasets/shared"
import { createUsersFixture } from "../datasets/users.mock"

export { DEMO_NOW }

export function createInitialMockSnapshot(): MockDatabaseSnapshot {
  const users = createUsersFixture()
  const roles = createRolesFixture()
  const notifications = createNotificationsFixture()
  const auditLogs = createAuditLogsFixture()

  return {
    users,
    roles,
    notifications,
    auditLogs,
    sequences: {
      users: users.length,
      roles: roles.length,
      notifications: notifications.length,
      auditLogs: auditLogs.length,
    },
  }
}
