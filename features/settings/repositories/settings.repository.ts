import type { WorkspaceSettings } from "../types/settings.types"

export interface SettingsRepository {
  load(): WorkspaceSettings
  save(settings: WorkspaceSettings): void
  clear(): void
}
