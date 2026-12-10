import type { Permission } from "../types/role.types"

export interface PermissionGroup {
  id: string
  label: string
  description: string
  permissions: Permission[]
}

export const PERMISSION_LABELS: Record<Permission, string> = {
  "dashboard.read": "View dashboard",
  "users.read": "View users",
  "users.create": "Create users",
  "users.update": "Edit users and status",
  "users.delete": "Delete users",
  "roles.read": "View roles",
  "roles.create": "Create roles",
  "roles.update": "Edit roles and permissions",
  "roles.delete": "Delete custom roles",
  "analytics.read": "View analytics",
  "reports.read": "View reports",
  "reports.export": "Export reports",
  "files.read": "View files",
  "files.upload": "Upload files",
  "files.delete": "Delete files",
  "billing.read": "View billing",
  "audit_logs.read": "View audit logs",
  "support.read": "View support",
  "support.create": "Create support tickets",
  "support.update": "Reply and change ticket status",
  "notifications.read": "View notifications",
  "notifications.update": "Mark notifications read",
  "notifications.delete": "Delete notifications",
  "settings.read": "View settings",
  "settings.update": "Change workspace settings",
}

export const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    description: "Workspace overview widgets and metrics.",
    permissions: ["dashboard.read"],
  },
  {
    id: "users",
    label: "Users",
    description: "People directory, account status, and deletion.",
    permissions: ["users.read", "users.create", "users.update", "users.delete"],
  },
  {
    id: "roles",
    label: "Roles",
    description: "Role definitions and the permission matrix.",
    permissions: ["roles.read", "roles.create", "roles.update", "roles.delete"],
  },
  {
    id: "analytics",
    label: "Analytics",
    description: "Trends, funnels, and performance analysis.",
    permissions: ["analytics.read"],
  },
  {
    id: "reports",
    label: "Reports",
    description: "Saved reports and export actions.",
    permissions: ["reports.read", "reports.export"],
  },
  {
    id: "files",
    label: "Files",
    description: "Workspace files, uploads, and deletion.",
    permissions: ["files.read", "files.upload", "files.delete"],
  },
  {
    id: "billing",
    label: "Billing",
    description: "Plans, invoices, and payment history.",
    permissions: ["billing.read"],
  },
  {
    id: "audit-logs",
    label: "Audit logs",
    description: "The workspace change record.",
    permissions: ["audit_logs.read"],
  },
  {
    id: "support",
    label: "Support",
    description: "Tickets, help requests, and replies.",
    permissions: ["support.read", "support.create", "support.update"],
  },
  {
    id: "notifications",
    label: "Notifications",
    description: "Inbox, read state, and deletion.",
    permissions: [
      "notifications.read",
      "notifications.update",
      "notifications.delete",
    ],
  },
  {
    id: "settings",
    label: "Settings",
    description: "Workspace configuration and policies.",
    permissions: ["settings.read", "settings.update"],
  },
]

export function getPermissionLabel(permission: Permission): string {
  return PERMISSION_LABELS[permission]
}
