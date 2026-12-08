export type NavigationGroupId =
  "overview" | "manage" | "analyze" | "operate" | "system"

export type NavigationItemId =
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

export type NavigationIconName =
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

export interface NavigationGroup {
  id: NavigationGroupId
  label: string
}

export interface NavigationItem {
  id: NavigationItemId
  label: string
  href: string
  icon: NavigationIconName
  group: NavigationGroupId
  description: string
}

export const NAVIGATION_GROUPS: NavigationGroup[] = [
  { id: "overview", label: "Overview" },
  { id: "manage", label: "Manage" },
  { id: "analyze", label: "Analyze" },
  { id: "operate", label: "Operate" },
  { id: "system", label: "System" },
]

export const NAVIGATION_ITEMS: NavigationItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "/dashboard",
    icon: "layout-dashboard",
    group: "overview",
    description: "Workspace overview and key activity.",
  },
  {
    id: "users",
    label: "Users",
    href: "/users",
    icon: "users",
    group: "manage",
    description: "People, access, and account status.",
  },
  {
    id: "roles",
    label: "Roles",
    href: "/roles",
    icon: "shield-check",
    group: "manage",
    description: "Permissions and role assignments.",
  },
  {
    id: "analytics",
    label: "Analytics",
    href: "/analytics",
    icon: "chart-line",
    group: "analyze",
    description: "Trends, funnels, and performance.",
  },
  {
    id: "reports",
    label: "Reports",
    href: "/reports",
    icon: "file-text",
    group: "analyze",
    description: "Saved reports and scheduled exports.",
  },
  {
    id: "files",
    label: "Files",
    href: "/files",
    icon: "folder-closed",
    group: "operate",
    description: "Documents, uploads, and storage.",
  },
  {
    id: "billing",
    label: "Billing",
    href: "/billing",
    icon: "credit-card",
    group: "operate",
    description: "Plans, invoices, and payment history.",
  },
  {
    id: "audit-logs",
    label: "Audit Logs",
    href: "/audit-logs",
    icon: "scroll-text",
    group: "operate",
    description: "A record of workspace changes.",
  },
  {
    id: "support",
    label: "Support",
    href: "/support",
    icon: "life-buoy",
    group: "operate",
    description: "Tickets and help requests.",
  },
  {
    id: "notifications",
    label: "Notifications",
    href: "/notifications",
    icon: "bell",
    group: "system",
    description: "Workspace alerts and delivery settings.",
  },
  {
    id: "settings",
    label: "Settings",
    href: "/settings",
    icon: "settings",
    group: "system",
    description: "Workspace, appearance, and preferences.",
  },
]

export function getNavigationItemsByGroup(
  group: NavigationGroupId
): NavigationItem[] {
  return NAVIGATION_ITEMS.filter((item) => item.group === group)
}
