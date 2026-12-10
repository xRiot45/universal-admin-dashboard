import type { AuditLogRepository } from "@/features/audit-logs/repositories/audit-log.repository"
import { SettingsService } from "@/features/settings/services/settings.service"
import { LocalStorageSettingsRepository } from "@/infrastructure/settings/local-storage-settings.repository"

export function createSettingsService(
  auditLogs: AuditLogRepository
): SettingsService {
  return new SettingsService(new LocalStorageSettingsRepository(), auditLogs)
}
