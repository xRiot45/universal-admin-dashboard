import { describe, expect, it, vi } from "vitest"

import {
  emitNotificationsChanged,
  subscribeNotificationsChanged,
} from "@/features/notifications/utils/notification-events"

describe("notification events", () => {
  it("notifies subscribers until they unsubscribe", () => {
    const listener = vi.fn()
    const unsubscribe = subscribeNotificationsChanged(listener)

    emitNotificationsChanged()
    expect(listener).toHaveBeenCalledTimes(1)

    unsubscribe()
    emitNotificationsChanged()
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it("supports multiple independent listeners", () => {
    const first = vi.fn()
    const second = vi.fn()
    const offFirst = subscribeNotificationsChanged(first)
    const offSecond = subscribeNotificationsChanged(second)

    emitNotificationsChanged()
    expect(first).toHaveBeenCalledTimes(1)
    expect(second).toHaveBeenCalledTimes(1)

    offFirst()
    offSecond()
  })
})
