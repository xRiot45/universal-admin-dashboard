import type { AuditLog } from "@/features/audit-logs/types/audit-log.types"

import { fixtureId, fixtureTimestamp } from "./shared"

const TEMPLATES = [
  {
    action: "user.created",
    entityType: "user",
    summary: "Created a workspace user.",
  },
  {
    action: "user.updated",
    entityType: "user",
    summary: "Updated a user profile.",
  },
  {
    action: "role.updated",
    entityType: "role",
    summary: "Updated role permissions.",
  },
  {
    action: "notification.marked_read",
    entityType: "notification",
    summary: "Marked a notification as read.",
  },
  {
    action: "file.uploaded",
    entityType: "file",
    summary: "Uploaded a workspace file.",
  },
  {
    action: "billing.viewed",
    entityType: "invoice",
    summary: "Viewed an invoice.",
  },
]

export function createAuditLogsFixture(): AuditLog[] {
  return Array.from({ length: 60 }, (_, index) => {
    const template = TEMPLATES[index % TEMPLATES.length]!
    const entityId =
      template.entityType === "user"
        ? fixtureId("usr", (index % 50) + 1)
        : template.entityType === "role"
          ? fixtureId("role", (index % 6) + 1)
          : template.entityType === "notification"
            ? fixtureId("ntf", (index % 30) + 1)
            : fixtureId("usr", (index % 50) + 1)

    return {
      id: fixtureId("log", index + 1),
      actorId: fixtureId("usr", ((index * 7) % 50) + 1),
      action: template.action,
      entityType: template.entityType,
      entityId,
      summary: template.summary,
      metadata: {
        source: "fixture",
        sequence: index + 1,
      },
      createdAt: fixtureTimestamp(-(index + 1) * 90),
    }
  })
}
