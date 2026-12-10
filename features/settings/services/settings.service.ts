import type { AuditLogRepository } from "@/features/audit-logs/repositories/audit-log.repository"
import type { SettingsRepository } from "@/features/settings/repositories/settings.repository"
import type {
  WorkspaceGeneralSettings,
  WorkspaceNotificationSettings,
  WorkspaceSecuritySettings,
  WorkspaceSettings,
} from "@/features/settings/types/settings.types"

type SettingsSection = keyof WorkspaceSettings

export class SettingsService {
  constructor(
    private readonly repository: SettingsRepository,
    private readonly auditLogs?: AuditLogRepository
  ) {}

  get(): WorkspaceSettings {
    return this.repository.load()
  }

  updateGeneral(
    input: WorkspaceGeneralSettings,
    actorId?: string
  ): WorkspaceSettings {
    const current = this.repository.load()
    const next = { ...current, general: input }
    this.repository.save(next)
    this.recordUpdate("general", actorId)

    return next
  }

  updateSecurity(
    input: WorkspaceSecuritySettings,
    actorId?: string
  ): WorkspaceSettings {
    const current = this.repository.load()
    const next = { ...current, security: input }
    this.repository.save(next)
    this.recordUpdate("security", actorId)

    return next
  }

  updateWorkspaceNotifications(
    input: WorkspaceNotificationSettings,
    actorId?: string
  ): WorkspaceSettings {
    const current = this.repository.load()
    const next = { ...current, notifications: input }
    this.repository.save(next)
    this.recordUpdate("notifications", actorId)

    return next
  }

  private recordUpdate(section: SettingsSection, actorId?: string): void {
    if (!actorId) {
      return
    }

    void this.auditLogs
      ?.create({
        actorId,
        action: "settings.updated",
        entityType: "settings",
        entityId: section,
        summary: `Workspace ${section} settings were updated.`,
        metadata: { section },
      })
      .catch(() => {
        // Audit is best-effort and must not fail the settings save.
      })
  }
}
