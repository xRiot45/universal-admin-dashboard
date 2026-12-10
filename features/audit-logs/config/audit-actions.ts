export type AuditActionGroup =
  "user" | "role" | "settings" | "file" | "support" | "billing" | "notification"

export interface AuditActionMeta {
  action: string
  label: string
  group: AuditActionGroup
}

export const AUDIT_ACTIONS: AuditActionMeta[] = [
  { action: "user.created", label: "User created", group: "user" },
  { action: "user.updated", label: "User updated", group: "user" },
  {
    action: "user.status_changed",
    label: "User status changed",
    group: "user",
  },
  { action: "user.deleted", label: "User deleted", group: "user" },
  { action: "role.created", label: "Role created", group: "role" },
  { action: "role.updated", label: "Role updated", group: "role" },
  { action: "role.deleted", label: "Role deleted", group: "role" },
  { action: "settings.updated", label: "Settings updated", group: "settings" },
  { action: "file.uploaded", label: "File uploaded", group: "file" },
  { action: "file.deleted", label: "File deleted", group: "file" },
  {
    action: "support.ticket_created",
    label: "Support ticket created",
    group: "support",
  },
  { action: "support.replied", label: "Support reply added", group: "support" },
  {
    action: "support.status_changed",
    label: "Support status changed",
    group: "support",
  },
  { action: "billing.viewed", label: "Billing viewed", group: "billing" },
  {
    action: "notification.marked_read",
    label: "Notification marked read",
    group: "notification",
  },
]

const ACTION_LABELS = new Map(
  AUDIT_ACTIONS.map((item) => [item.action, item.label] as const)
)

export function getAuditActionLabel(action: string): string {
  return ACTION_LABELS.get(action) ?? action
}

export const AUDIT_ENTITY_OPTIONS = [
  { value: "user", label: "User" },
  { value: "role", label: "Role" },
  { value: "settings", label: "Settings" },
  { value: "file", label: "File" },
  { value: "support_ticket", label: "Support ticket" },
  { value: "notification", label: "Notification" },
  { value: "invoice", label: "Invoice" },
] as const
