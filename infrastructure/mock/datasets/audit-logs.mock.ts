import type { AuditLog } from "@/features/audit-logs/types/audit-log.types"
import { getMockIpAddress } from "@/lib/utils/mock-ip"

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
  {
    action: "support.ticket_created",
    entityType: "support_ticket",
    summary: "Created a support ticket.",
  },
  {
    action: "support.replied",
    entityType: "support_ticket",
    summary: "Replied to a support ticket.",
  },
]

export function createAuditLogsFixture(): AuditLog[] {
  return Array.from({ length: 60 }, (_, index) => {
    const template = TEMPLATES[index % TEMPLATES.length]!
    const actorId = fixtureId("usr", ((index * 7) % 50) + 1)
    const entityId =
      template.entityType === "user"
        ? fixtureId("usr", (index % 50) + 1)
        : template.entityType === "role"
          ? fixtureId("role", (index % 6) + 1)
          : template.entityType === "notification"
            ? fixtureId("ntf", (index % 30) + 1)
            : template.entityType === "file"
              ? fixtureId("file", (index % 18) + 1)
              : template.entityType === "support_ticket"
                ? fixtureId("tkt", (index % 12) + 1)
                : fixtureId("inv", (index % 8) + 1)

    return {
      id: fixtureId("log", index + 1),
      actorId,
      action: template.action,
      entityType: template.entityType,
      entityId,
      summary: template.summary,
      metadata: {
        source: "fixture",
        sequence: index + 1,
      },
      ipAddress: getMockIpAddress(actorId),
      createdAt: fixtureTimestamp(-(index + 1) * 90),
    }
  })
}
