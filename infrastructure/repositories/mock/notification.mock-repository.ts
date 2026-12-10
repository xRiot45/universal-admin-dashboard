import type {
  PaginatedResult,
  PaginationParams,
  SortParams,
} from "@/lib/types/data"
import { AppError } from "@/lib/types/errors"
import {
  applySort,
  matchesSearch,
  normalizePagination,
  paginate,
} from "@/lib/utils/query"

import type {
  CreateNotificationInput,
  Notification,
  NotificationFilters,
} from "@/features/notifications/types/notification.types"
import type { NotificationRepository } from "@/features/notifications/repositories/notification.repository"
import type { MockDatabase } from "@/infrastructure/mock/store/mock-database"
import { nextId } from "@/infrastructure/mock/store/next-id"

const SORT_FIELDS = new Set(["title", "category", "read", "createdAt"])
const DEFAULT_SORT: SortParams[] = [{ id: "createdAt", desc: true }]

export class MockNotificationRepository implements NotificationRepository {
  constructor(private readonly database: MockDatabase) {}

  async findAll(
    filters: NotificationFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<Notification>> {
    const notifications = this.database
      .getSnapshot()
      .notifications.filter(
        (notification) =>
          matchesSearch(
            [notification.title, notification.message],
            filters.search
          ) &&
          (!filters.userId || notification.userId === filters.userId) &&
          (!filters.category || notification.category === filters.category) &&
          (filters.read === undefined || notification.read === filters.read)
      )

    return paginate(
      applySort(notifications, sort, SORT_FIELDS, DEFAULT_SORT),
      normalizePagination(pagination)
    )
  }

  async findById(id: string): Promise<Notification | null> {
    return (
      this.database
        .getSnapshot()
        .notifications.find((notification) => notification.id === id) ?? null
    )
  }

  async create(input: CreateNotificationInput): Promise<Notification> {
    const now = this.database.clock.now().toISOString()
    let created: Notification | null = null

    this.database.mutate((draft) => {
      created = {
        ...input,
        id: nextId(draft, "notifications"),
        read: false,
        createdAt: now,
      }
      draft.notifications.unshift(created)
    })

    if (!created) {
      throw new AppError({
        code: "UNKNOWN",
        message: "The notification could not be created.",
      })
    }

    return created
  }

  async markRead(id: string): Promise<Notification> {
    const now = this.database.clock.now().toISOString()
    let updated: Notification | null = null

    this.database.mutate((draft) => {
      const index = draft.notifications.findIndex(
        (notification) => notification.id === id
      )

      if (index === -1) {
        throw new AppError({
          code: "NOT_FOUND",
          message: `Notification ${id} was not found.`,
        })
      }

      const existing = draft.notifications[index]!

      if (existing.read) {
        updated = existing
        return
      }

      updated = {
        ...existing,
        read: true,
        readAt: now,
      }
      draft.notifications[index] = updated
    })

    if (!updated) {
      throw new AppError({
        code: "NOT_FOUND",
        message: `Notification ${id} was not found.`,
      })
    }

    return updated
  }

  async markAllRead(userId?: string): Promise<number> {
    const now = this.database.clock.now().toISOString()
    let changed = 0

    this.database.mutate((draft) => {
      for (const notification of draft.notifications) {
        if (notification.read || (userId && notification.userId !== userId)) {
          continue
        }

        notification.read = true
        notification.readAt = now
        changed += 1
      }
    })

    return changed
  }

  async unreadCount(userId?: string): Promise<number> {
    return this.database
      .getSnapshot()
      .notifications.filter(
        (notification) =>
          !notification.read && (!userId || notification.userId === userId)
      ).length
  }

  async delete(id: string): Promise<void> {
    this.database.mutate((draft) => {
      const index = draft.notifications.findIndex(
        (notification) => notification.id === id
      )

      if (index === -1) {
        throw new AppError({
          code: "NOT_FOUND",
          message: `Notification ${id} was not found.`,
        })
      }

      draft.notifications.splice(index, 1)
    })
  }
}
