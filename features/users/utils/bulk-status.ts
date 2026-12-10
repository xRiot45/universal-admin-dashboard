import { isAppError } from "@/lib/types/errors"

import type { User, UserStatus } from "../types/user.types"

export interface BulkStatusFailure {
  id: string
  message: string
}

export interface BulkStatusResult {
  succeeded: string[]
  failed: BulkStatusFailure[]
}

export async function applyBulkStatus(
  ids: string[],
  status: UserStatus,
  update: (id: string, status: UserStatus) => Promise<User>
): Promise<BulkStatusResult> {
  const results = await Promise.allSettled(ids.map((id) => update(id, status)))
  const succeeded: string[] = []
  const failed: BulkStatusFailure[] = []

  results.forEach((result, index) => {
    const id = ids[index]!

    if (result.status === "fulfilled") {
      succeeded.push(id)
      return
    }

    failed.push({
      id,
      message: isAppError(result.reason)
        ? result.reason.message
        : "The status change failed.",
    })
  })

  return { succeeded, failed }
}
