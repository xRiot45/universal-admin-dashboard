import { fixedClock } from "@/lib/utils/clock"
import type { StorageLike } from "@/infrastructure/mock/persistence/persistence.types"
import { createInitialMockSnapshot } from "@/infrastructure/mock/fixtures"
import { NoopPersistenceAdapter } from "@/infrastructure/mock/persistence/noop-persistence"
import { MockAuditLogRepository } from "@/infrastructure/repositories/mock/audit-log.mock-repository"
import { MockNotificationRepository } from "@/infrastructure/repositories/mock/notification.mock-repository"
import { MockRoleRepository } from "@/infrastructure/repositories/mock/role.mock-repository"
import { MockUserRepository } from "@/infrastructure/repositories/mock/user.mock-repository"
import { MockFileRepository } from "@/infrastructure/repositories/mock/file.mock-repository"
import { MockSupportRepository } from "@/infrastructure/repositories/mock/support.mock-repository"
import { MockReportRepository } from "@/infrastructure/repositories/mock/report.mock-repository"
import { MockBillingRepository } from "@/infrastructure/repositories/mock/billing.mock-repository"
import { MockDatabase } from "@/infrastructure/mock/store/mock-database"
import { UserService } from "@/features/users/services/user.service"
import { RoleService } from "@/features/roles/services/role.service"
import { NotificationService } from "@/features/notifications/services/notification.service"
import { AuditLogService } from "@/features/audit-logs/services/audit-log.service"
import { FileService } from "@/features/files/services/file.service"
import { SupportService } from "@/features/support/services/support.service"
import { ReportService } from "@/features/reports/services/report.service"
import { BillingService } from "@/features/billing/services/billing.service"
import { AnalyticsService } from "@/features/analytics/services/analytics.service"
import { createDashboardService } from "@/composition/dashboard"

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
  const files = new MockFileRepository(database)
  const supportRepository = new MockSupportRepository(database)

  return {
    database,
    repositories: {
      users,
      roles,
      notifications,
      auditLogs,
      files,
      supportRepository,
    },
    userService: new UserService(users, roles, notifications, auditLogs),
    roleService: new RoleService(roles, users, notifications, auditLogs),
    notificationService: new NotificationService(notifications),
    auditLogService: new AuditLogService(auditLogs),
    fileService: new FileService(files, auditLogs),
    supportService: new SupportService(supportRepository, users, auditLogs),
    reportService: new ReportService(new MockReportRepository()),
    billingService: new BillingService(new MockBillingRepository()),
    analyticsService: new AnalyticsService(createDashboardService()),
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
