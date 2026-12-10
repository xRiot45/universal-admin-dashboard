export const NOTIFICATIONS_CHANGED_EVENT = "uad:notifications-changed"

const eventTarget: EventTarget | null =
  typeof window !== "undefined"
    ? window
    : typeof EventTarget !== "undefined"
      ? new EventTarget()
      : null

export function emitNotificationsChanged(): void {
  eventTarget?.dispatchEvent(new Event(NOTIFICATIONS_CHANGED_EVENT))
}

export function subscribeNotificationsChanged(
  listener: () => void
): () => void {
  if (!eventTarget) {
    return () => undefined
  }

  eventTarget.addEventListener(NOTIFICATIONS_CHANGED_EVENT, listener)

  return () => {
    eventTarget.removeEventListener(NOTIFICATIONS_CHANGED_EVENT, listener)
  }
}
