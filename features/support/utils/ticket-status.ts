import type { TicketStatus } from "../types/support.types"

export function canTransitionStatus(
  current: TicketStatus,
  next: TicketStatus
): boolean {
  if (current === "closed") {
    return false
  }

  return next !== current
}
