import type {
  PaginatedResult,
  PaginationParams,
  SortParams,
} from "@/lib/types/data"
import { AppError } from "@/lib/types/errors"

import type {
  Notification,
  NotificationFilters,
} from "../types/notification.types"
import type { NotificationRepository } from "../repositories/notification.repository"

export class NotificationService {
  constructor(private readonly notifications: NotificationRepository) {}

  async list(
    filters: NotificationFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<Notification>> {
    return this.notifications.findAll(filters, pagination, sort)
  }

  async getById(id: string): Promise<Notification> {
    const notification = await this.notifications.findById(id)

    if (!notification) {
      throw new AppError({
        code: "NOT_FOUND",
        message: `Notification ${id} was not found.`,
      })
    }

    return notification
  }

  async markRead(id: string): Promise<Notification> {
    return this.notifications.markRead(id)
  }

  async markAllRead(userId?: string): Promise<number> {
    return this.notifications.markAllRead(userId)
  }

  async unreadCount(userId?: string): Promise<number> {
    return this.notifications.unreadCount(userId)
  }

  async delete(id: string): Promise<void> {
    await this.notifications.delete(id)
  }
}
