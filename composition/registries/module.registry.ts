import type { Permission } from "@/features/roles"

export type ModuleId =
  | "dashboard"
  | "users"
  | "roles"
  | "analytics"
  | "reports"
  | "files"
  | "billing"
  | "audit-logs"
  | "support"
  | "notifications"
  | "settings"

export type ModuleGroupId =
  "overview" | "manage" | "analyze" | "operate" | "system"

export type ModuleIconName =
  | "layout-dashboard"
  | "users"
  | "shield-check"
  | "chart-line"
  | "file-text"
  | "folder-closed"
  | "credit-card"
  | "scroll-text"
  | "life-buoy"
  | "bell"
  | "settings"

export interface ModuleConfig {
  id: ModuleId
  label: string
  description: string
  route: string
  icon: ModuleIconName
  group: ModuleGroupId
  phase: 6 | 7 | 8
  enabled: boolean
  requiredPermissions: Permission[]
}

export const MODULE_REGISTRY: ModuleConfig[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    description: "Workspace overview and key activity.",
    route: "/dashboard",
    icon: "layout-dashboard",
    group: "overview",
    phase: 6,
    enabled: true,
    requiredPermissions: ["dashboard.read"],
  },
  {
    id: "users",
    label: "Users",
    description: "People, access, and account status.",
    route: "/users",
    icon: "users",
    group: "manage",
    phase: 7,
    enabled: true,
    requiredPermissions: ["users.read"],
  },
  {
    id: "roles",
    label: "Roles",
    description: "Permissions and role assignments.",
    route: "/roles",
    icon: "shield-check",
    group: "manage",
    phase: 7,
    enabled: true,
    requiredPermissions: ["roles.read"],
  },
  {
    id: "analytics",
    label: "Analytics",
    description: "Trends, funnels, and performance.",
    route: "/analytics",
    icon: "chart-line",
    group: "analyze",
    phase: 8,
    enabled: true,
    requiredPermissions: ["analytics.read"],
  },
  {
    id: "reports",
    label: "Reports",
    description: "Saved reports and scheduled exports.",
    route: "/reports",
    icon: "file-text",
    group: "analyze",
    phase: 8,
    enabled: true,
    requiredPermissions: ["reports.read"],
  },
  {
    id: "files",
    label: "Files",
    description: "Documents, uploads, and storage.",
    route: "/files",
    icon: "folder-closed",
    group: "operate",
    phase: 8,
    enabled: true,
    requiredPermissions: ["files.read"],
  },
  {
    id: "billing",
    label: "Billing",
    description: "Plans, invoices, and payment history.",
    route: "/billing",
    icon: "credit-card",
    group: "operate",
    phase: 8,
    enabled: true,
    requiredPermissions: ["billing.read"],
  },
  {
    id: "audit-logs",
    label: "Audit Logs",
    description: "A record of workspace changes.",
    route: "/audit-logs",
    icon: "scroll-text",
    group: "operate",
    phase: 8,
    enabled: true,
    requiredPermissions: ["audit_logs.read"],
  },
  {
    id: "support",
    label: "Support",
    description: "Tickets and help requests.",
    route: "/support",
    icon: "life-buoy",
    group: "operate",
    phase: 8,
    enabled: true,
    requiredPermissions: ["support.read"],
  },
  {
    id: "notifications",
    label: "Notifications",
    description: "Workspace alerts and delivery settings.",
    route: "/notifications",
    icon: "bell",
    group: "system",
    phase: 7,
    enabled: true,
    requiredPermissions: ["notifications.read"],
  },
  {
    id: "settings",
    label: "Settings",
    description: "Workspace, appearance, and preferences.",
    route: "/settings",
    icon: "settings",
    group: "system",
    phase: 7,
    enabled: true,
    requiredPermissions: ["settings.read"],
  },
]

export function getModuleById(id: ModuleId): ModuleConfig | undefined {
  return MODULE_REGISTRY.find((entry) => entry.id === id)
}

export function getModuleByPath(pathname: string): ModuleConfig | undefined {
  const current =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.replace(/\/+$/, "")
      : pathname
  let active: ModuleConfig | undefined

  for (const entry of MODULE_REGISTRY) {
    const matches =
      current === entry.route || current.startsWith(`${entry.route}/`)

    if (!matches) {
      continue
    }

    if (!active || entry.route.length > active.route.length) {
      active = entry
    }
  }

  return active
}

export function getActiveModule(pathname: string): ModuleConfig | undefined {
  return getModuleByPath(pathname)
}
