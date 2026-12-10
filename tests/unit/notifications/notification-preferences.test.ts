import { describe, expect, it } from "vitest"

import { LocalStorageNotificationPreferences } from "@/infrastructure/notifications/local-storage-notification-preferences"
import { NOTIFICATION_PREFERENCES_STORAGE_KEY } from "@/infrastructure/notifications/local-storage-notification-preferences"
import type { NotificationPreferences } from "@/features/notifications/types/notification-preferences.types"

import { FakeStorage } from "../../helpers/core-services"

const PREFERENCES: NotificationPreferences = {
  emailEnabled: false,
  inAppEnabled: true,
  categories: {
    system: true,
    account: false,
    billing: true,
    security: true,
    support: false,
  },
}

describe("notification preferences", () => {
  it("falls back to defaults for a new user", () => {
    const store = new LocalStorageNotificationPreferences(new FakeStorage())
    const preferences = store.load("usr_0009")

    expect(preferences.emailEnabled).toBe(true)
    expect(preferences.inAppEnabled).toBe(true)
    expect(preferences.categories.support).toBe(true)
  })

  it("stores preferences per user", () => {
    const storage = new FakeStorage()
    const store = new LocalStorageNotificationPreferences(storage)

    store.save("usr_0009", PREFERENCES)

    expect(store.load("usr_0009")).toEqual(PREFERENCES)
    expect(store.load("usr_0010")).not.toEqual(PREFERENCES)
    expect(storage.getItem(NOTIFICATION_PREFERENCES_STORAGE_KEY)).toContain(
      "usr_0009"
    )
  })

  it("ignores an invalid user entry and keeps valid ones", () => {
    const storage = new FakeStorage()

    storage.setItem(
      NOTIFICATION_PREFERENCES_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        users: {
          usr_0009: PREFERENCES,
          usr_0010: { emailEnabled: "yes" },
        },
      })
    )

    const store = new LocalStorageNotificationPreferences(storage)

    expect(store.load("usr_0009")).toEqual(PREFERENCES)
    expect(store.load("usr_0010").emailEnabled).toBe(true)
  })

  it("throws a storage error when the write fails", () => {
    const storage = new FakeStorage()
    const store = new LocalStorageNotificationPreferences(storage)
    storage.failWrites = true

    expect(() => store.save("usr_0009", PREFERENCES)).toThrow()
  })
})
