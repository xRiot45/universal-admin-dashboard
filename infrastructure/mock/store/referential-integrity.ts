import type { MockDatabaseSnapshot } from "./mock-database.types"
import { AppError } from "@/lib/types/errors"

function assertUnique(values: string[], label: string) {
  if (new Set(values).size !== values.length) {
    throw new AppError({
      code: "VALIDATION_ERROR",
      message: `Duplicate ${label} detected in the mock database.`,
    })
  }
}

export function assertReferentialIntegrity(
  snapshot: MockDatabaseSnapshot
): void {
  assertUnique(
    snapshot.users.map((user) => user.id),
    "user id"
  )
  assertUnique(
    snapshot.roles.map((role) => role.id),
    "role id"
  )
  assertUnique(
    snapshot.notifications.map((notification) => notification.id),
    "notification id"
  )
  assertUnique(
    snapshot.auditLogs.map((log) => log.id),
    "audit log id"
  )
  assertUnique(
    snapshot.users.map((user) => user.email.toLowerCase()),
    "user email"
  )
  assertUnique(
    snapshot.roles.map((role) => role.name.toLowerCase()),
    "role name"
  )

  const roleIds = new Set(snapshot.roles.map((role) => role.id))
  const userIds = new Set(snapshot.users.map((user) => user.id))

  for (const user of snapshot.users) {
    if (!roleIds.has(user.roleId)) {
      throw new AppError({
        code: "VALIDATION_ERROR",
        message: `User ${user.id} references an unknown role.`,
        details: { userId: user.id, roleId: user.roleId },
      })
    }
  }

  for (const notification of snapshot.notifications) {
    if (!userIds.has(notification.userId)) {
      throw new AppError({
        code: "VALIDATION_ERROR",
        message: `Notification ${notification.id} references an unknown user.`,
        details: {
          notificationId: notification.id,
          userId: notification.userId,
        },
      })
    }
  }

  for (const log of snapshot.auditLogs) {
    if (!userIds.has(log.actorId)) {
      throw new AppError({
        code: "VALIDATION_ERROR",
        message: `Audit log ${log.id} references an unknown actor.`,
        details: { auditLogId: log.id, actorId: log.actorId },
      })
    }
  }
}
