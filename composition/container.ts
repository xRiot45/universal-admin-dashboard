import type { Clock } from "@/lib/utils/clock"
import { systemClock } from "@/lib/utils/clock"
import type { DataSource, MockPersistenceMode } from "@/lib/types/data"
import { AppError } from "@/lib/types/errors"

import { UserService } from "@/features/users/services/user.service"
import { RoleService } from "@/features/roles/services/role.service"
import { NotificationService } from "@/features/notifications/services/notification.service"
import { AuditLogService } from "@/features/audit-logs/services/audit-log.service"

import { createInitialMockSnapshot } from "@/infrastructure/mock/fixtures"
import { NoopPersistenceAdapter } from "@/infrastructure/mock/persistence/noop-persistence"
import { LocalStoragePersistenceAdapter } from "@/infrastructure/mock/persistence/local-storage-persistence"
import { resetMockData } from "@/infrastructure/mock/reset/reset-mock-data"
import { MockDatabase } from "@/infrastructure/mock/store/mock-database"
import { MockUserRepository } from "@/infrastructure/repositories/mock/user.mock-repository"
import { MockRoleRepository } from "@/infrastructure/repositories/mock/role.mock-repository"
import { MockNotificationRepository } from "@/infrastructure/repositories/mock/notification.mock-repository"
import { MockAuditLogRepository } from "@/infrastructure/repositories/mock/audit-log.mock-repository"

export interface CreateAppContainerOptions {
  dataSource: DataSource
  persistenceMode: MockPersistenceMode
  clock?: Clock
}

export interface AppServices {
  users: UserService
  roles: RoleService
  notifications: NotificationService
  auditLogs: AuditLogService
}

export interface AppContainer {
  services: AppServices
  database: MockDatabase
  reset(): void
}

export function createAppContainer({
  dataSource,
  persistenceMode,
  clock = systemClock,
}: CreateAppContainerOptions): AppContainer {
  if (dataSource !== "mock") {
    throw new AppError({
      code: "CONFIG_ERROR",
      message: `Data source "${dataSource}" is not available in Phase 4.`,
      details: { dataSource },
    })
  }

  const persistence =
    persistenceMode === "local"
      ? new LocalStoragePersistenceAdapter()
      : new NoopPersistenceAdapter()

  const database = new MockDatabase({
    initialSnapshot: createInitialMockSnapshot(),
    persistence,
    clock,
  })
  const userRepository = new MockUserRepository(database)
  const roleRepository = new MockRoleRepository(database)
  const notificationRepository = new MockNotificationRepository(database)
  const auditLogRepository = new MockAuditLogRepository(database)

  const services: AppServices = {
    users: new UserService(
      userRepository,
      roleRepository,
      notificationRepository,
      auditLogRepository
    ),
    roles: new RoleService(roleRepository, userRepository),
    notifications: new NotificationService(notificationRepository),
    auditLogs: new AuditLogService(auditLogRepository),
  }

  return {
    services,
    database,
    reset: () => resetMockData(database),
  }
}
