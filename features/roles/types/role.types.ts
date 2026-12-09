export const PERMISSIONS = [
  "dashboard.read",
  "users.read",
  "users.create",
  "users.update",
  "users.delete",
  "roles.read",
  "roles.create",
  "roles.update",
  "roles.delete",
  "analytics.read",
  "reports.read",
  "reports.export",
  "files.read",
  "files.upload",
  "files.delete",
  "billing.read",
  "audit_logs.read",
  "support.read",
  "notifications.read",
  "notifications.update",
  "notifications.delete",
  "settings.update",
] as const

export type Permission = (typeof PERMISSIONS)[number]

export interface Role {
  id: string
  name: string
  description: string
  permissions: Permission[]
  createdAt: string
  updatedAt: string
}

export interface RoleFilters {
  search?: string
  permission?: Permission
}

export interface CreateRoleInput {
  name: string
  description?: string
  permissions: Permission[]
}

export type UpdateRoleInput = Partial<CreateRoleInput>
