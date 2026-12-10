import type { Clock } from "@/lib/utils/clock"
import { systemClock } from "@/lib/utils/clock"
import type { DataSource, MockPersistenceMode } from "@/lib/types/data"
import { AppError } from "@/lib/types/errors"

import { UserService } from "@/features/users/services/user.service"
import { RoleService } from "@/features/roles/services/role.service"
import { NotificationService } from "@/features/notifications/services/notification.service"
import { NotificationPreferenceService } from "@/features/notifications/services/notification-preference.service"
import { AuditLogService } from "@/features/audit-logs/services/audit-log.service"
import { ProfileService } from "@/features/profile/services/profile.service"
import { SettingsService } from "@/features/settings/services/settings.service"
import { AnalyticsService } from "@/features/analytics/services/analytics.service"
import { ReportService } from "@/features/reports/services/report.service"
import { FileService } from "@/features/files/services/file.service"
import { BillingService } from "@/features/billing/services/billing.service"
import { SupportService } from "@/features/support/services/support.service"
import { createDashboardService } from "@/composition/dashboard"
import { createSettingsService } from "@/composition/settings"
import { LocalStorageNotificationPreferences } from "@/infrastructure/notifications/local-storage-notification-preferences"

import { createInitialMockSnapshot } from "@/infrastructure/mock/fixtures"
import { NoopPersistenceAdapter } from "@/infrastructure/mock/persistence/noop-persistence"
import { LocalStoragePersistenceAdapter } from "@/infrastructure/mock/persistence/local-storage-persistence"
import { resetMockData } from "@/infrastructure/mock/reset/reset-mock-data"
import { MockDatabase } from "@/infrastructure/mock/store/mock-database"
import { MockUserRepository } from "@/infrastructure/repositories/mock/user.mock-repository"
import { MockRoleRepository } from "@/infrastructure/repositories/mock/role.mock-repository"
import { MockNotificationRepository } from "@/infrastructure/repositories/mock/notification.mock-repository"
import { MockAuditLogRepository } from "@/infrastructure/repositories/mock/audit-log.mock-repository"
import { MockFileRepository } from "@/infrastructure/repositories/mock/file.mock-repository"
import { MockReportRepository } from "@/infrastructure/repositories/mock/report.mock-repository"
import { MockBillingRepository } from "@/infrastructure/repositories/mock/billing.mock-repository"
import { MockSupportRepository } from "@/infrastructure/repositories/mock/support.mock-repository"

export interface CreateAppContainerOptions {
  dataSource: DataSource
  persistenceMode: MockPersistenceMode
  clock?: Clock
}

export interface AppServices {
  users: UserService
  roles: RoleService
  notifications: NotificationService
  notificationPreferences: NotificationPreferenceService
  auditLogs: AuditLogService
  profile: ProfileService
  settings: SettingsService
  analytics: AnalyticsService
  reports: ReportService
  files: FileService
  billing: BillingService
  support: SupportService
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
  const fileRepository = new MockFileRepository(database)
  const supportRepository = new MockSupportRepository(database)

  const userService = new UserService(
    userRepository,
    roleRepository,
    notificationRepository,
    auditLogRepository
  )
  const roleService = new RoleService(
    roleRepository,
    userRepository,
    notificationRepository,
    auditLogRepository
  )

  const services: AppServices = {
    users: userService,
    roles: roleService,
    notifications: new NotificationService(notificationRepository),
    notificationPreferences: new NotificationPreferenceService(
      new LocalStorageNotificationPreferences()
    ),
    auditLogs: new AuditLogService(auditLogRepository),
    profile: new ProfileService(userService, roleService),
    settings: createSettingsService(auditLogRepository),
    analytics: new AnalyticsService(createDashboardService()),
    reports: new ReportService(new MockReportRepository()),
    files: new FileService(fileRepository, auditLogRepository),
    billing: new BillingService(new MockBillingRepository()),
    support: new SupportService(
      supportRepository,
      userRepository,
      auditLogRepository
    ),
  }

  return {
    services,
    database,
    reset: () => resetMockData(database),
  }
}
