import type {
  Notification,
  NotificationCategory,
} from "@/features/notifications/types/notification.types"

import { fixtureId, fixtureTimestamp } from "./shared"

const CATEGORIES: NotificationCategory[] = [
  "system",
  "account",
  "billing",
  "security",
  "support",
]

const TEMPLATES = [
  {
    title: "Workspace ready",
    message: "Your workspace is ready for the next review.",
    href: "/dashboard",
  },
  {
    title: "New user invited",
    message: "A teammate accepted the invitation to the workspace.",
    href: "/users",
  },
  {
    title: "Role updated",
    message: "A role permission set changed.",
    href: "/roles",
  },
  {
    title: "Report exported",
    message: "The latest report export finished.",
    href: "/reports",
  },
  {
    title: "File uploaded",
    message: "A new file was added to the workspace.",
    href: "/files",
  },
  {
    title: "Invoice available",
    message: "A new invoice is available in billing.",
    href: "/billing",
  },
  {
    title: "Audit event recorded",
    message: "A workspace change was added to the audit log.",
    href: "/audit-logs",
  },
  {
    title: "Support ticket updated",
    message: "A support request received a reply.",
    href: "/support",
  },
  {
    title: "Notification preferences",
    message: "Review which workspace alerts you receive.",
    href: "/notifications",
  },
  {
    title: "Settings review",
    message: "A workspace setting needs attention.",
    href: "/settings",
  },
]

export function createNotificationsFixture(): Notification[] {
  return Array.from({ length: 30 }, (_, index) => {
    const template = TEMPLATES[index % TEMPLATES.length]!
    const group = Math.floor(index / 3)
    const position = index % 3
    const readThreshold = group < 2 ? 0 : group < 6 ? 1 : 2
    const read = position < readThreshold
    const createdAt = fixtureTimestamp(-(index + 1) * 75)

    return {
      id: fixtureId("ntf", index + 1),
      userId: fixtureId("usr", group + 1),
      category: CATEGORIES[index % CATEGORIES.length]!,
      title: template.title,
      message: template.message,
      read,
      readAt: read ? fixtureTimestamp(-(index + 1) * 75 + 20) : undefined,
      href: template.href,
      createdAt,
    }
  })
}
