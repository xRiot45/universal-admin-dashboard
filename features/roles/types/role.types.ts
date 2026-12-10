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
  "support.create",
  "support.update",
  "notifications.read",
  "notifications.update",
  "notifications.delete",
  "settings.read",
  "settings.update",
] as const

export type Permission = (typeof PERMISSIONS)[number]

export const ROLE_KEYS = [
  "super_admin",
  "admin",
  "manager",
  "staff",
  "viewer",
  "auditor",
] as const

export type BuiltInRoleKey = (typeof ROLE_KEYS)[number]

export type CustomRoleKey = `custom_${string}`

export type RoleKey = BuiltInRoleKey | CustomRoleKey

export interface Role {
  id: string
  key: RoleKey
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

export interface RoleListRow {
  role: Role
  userCount: number
}

export interface CreateRoleInput {
  key: RoleKey
  name: string
  description?: string
  permissions: Permission[]
}

export interface CreateCustomRoleInput {
  name: string
  description?: string
  permissions: Permission[]
}

export interface UpdateRoleInput {
  name?: string
  description?: string
  permissions?: Permission[]
}
