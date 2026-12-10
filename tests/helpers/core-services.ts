import { fixedClock } from "@/lib/utils/clock"
import type { StorageLike } from "@/infrastructure/mock/persistence/persistence.types"
import { createInitialMockSnapshot } from "@/infrastructure/mock/fixtures"
import { NoopPersistenceAdapter } from "@/infrastructure/mock/persistence/noop-persistence"
import { MockAuditLogRepository } from "@/infrastructure/repositories/mock/audit-log.mock-repository"
import { MockNotificationRepository } from "@/infrastructure/repositories/mock/notification.mock-repository"
import { MockRoleRepository } from "@/infrastructure/repositories/mock/role.mock-repository"
import { MockUserRepository } from "@/infrastructure/repositories/mock/user.mock-repository"
import { MockDatabase } from "@/infrastructure/mock/store/mock-database"
import { UserService } from "@/features/users/services/user.service"
import { RoleService } from "@/features/roles/services/role.service"
import { NotificationService } from "@/features/notifications/services/notification.service"
import { AuditLogService } from "@/features/audit-logs/services/audit-log.service"

export const TEST_NOW = "2026-12-10T09:00:00.000Z"

export function createCoreServices() {
  const database = new MockDatabase({
    initialSnapshot: createInitialMockSnapshot(),
    persistence: new NoopPersistenceAdapter(),
    clock: fixedClock(TEST_NOW),
  })
  const users = new MockUserRepository(database)
  const roles = new MockRoleRepository(database)
  const notifications = new MockNotificationRepository(database)
  const auditLogs = new MockAuditLogRepository(database)

  return {
    database,
    repositories: { users, roles, notifications, auditLogs },
    userService: new UserService(users, roles, notifications, auditLogs),
    roleService: new RoleService(roles, users, notifications, auditLogs),
    notificationService: new NotificationService(notifications),
    auditLogService: new AuditLogService(auditLogs),
  }
}

export class FakeStorage implements StorageLike {
  readonly values = new Map<string, string>()
  failWrites = false

  getItem(key: string): string | null {
    return this.values.get(key) ?? null
  }

  setItem(key: string, value: string): void {
    if (this.failWrites) {
      throw new Error("Storage quota exceeded.")
    }

    this.values.set(key, value)
  }

  removeItem(key: string): void {
    this.values.delete(key)
  }
}

export function flushPromises(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0))
}
