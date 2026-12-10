import { describe, expect, it } from "vitest"

import { LocalStorageNotificationPreferences } from "@/infrastructure/notifications/local-storage-notification-preferences"
import { NotificationPreferenceService } from "@/features/notifications/services/notification-preference.service"
import type { NotificationPreferences } from "@/features/notifications/types/notification-preferences.types"

import { createCoreServices, FakeStorage } from "../../helpers/core-services"

const PREFERENCES: NotificationPreferences = {
  emailEnabled: false,
  inAppEnabled: true,
  categories: {
    system: true,
    account: true,
    billing: false,
    security: true,
    support: true,
  },
}

describe("notifications phase 7", () => {
  it("lists only the current user's notifications", async () => {
    const { notificationService } = createCoreServices()
    const result = await notificationService.list(
      { userId: "usr_0001" },
      { page: 1, pageSize: 50 }
    )

    expect(result.data.length).toBeGreaterThan(0)
    expect(result.data.every((item) => item.userId === "usr_0001")).toBe(true)
  })

  it("marks and deletes only notifications owned by the user", async () => {
    const { notificationService } = createCoreServices()
    const own = await notificationService.getForUser("ntf_0001", "usr_0001")

    await expect(
      notificationService.markReadForUser(own.id, "usr_0002")
    ).rejects.toMatchObject({ code: "NOT_FOUND" })
    await expect(
      notificationService.deleteForUser(own.id, "usr_0002")
    ).rejects.toMatchObject({ code: "NOT_FOUND" })

    const read = await notificationService.markReadForUser(own.id, "usr_0001")
    expect(read.read).toBe(true)

    await expect(
      notificationService.deleteForUser(own.id, "usr_0001")
    ).resolves.toBeUndefined()
    await expect(notificationService.getById(own.id)).rejects.toMatchObject({
      code: "NOT_FOUND",
    })
  })

  it("marks all read for one user without touching another inbox", async () => {
    const { notificationService } = createCoreServices()
    const otherUnreadBefore = await notificationService.unreadCount("usr_0002")

    await notificationService.markAllRead("usr_0001")

    expect(await notificationService.unreadCount("usr_0001")).toBe(0)
    expect(await notificationService.unreadCount("usr_0002")).toBe(
      otherUnreadBefore
    )
  })

  it("keeps notification preferences per user", () => {
    const service = new NotificationPreferenceService(
      new LocalStorageNotificationPreferences(new FakeStorage())
    )

    service.update("usr_0001", PREFERENCES)

    expect(service.get("usr_0001")).toEqual(PREFERENCES)
    expect(service.get("usr_0002").emailEnabled).toBe(true)
  })
})
