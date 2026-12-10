import type {
  PaginatedResult,
  PaginationParams,
  SortParams,
} from "@/lib/types/data"
import { AppError } from "@/lib/types/errors"

import type {
  CreateNotificationInput,
  Notification,
  NotificationFilters,
} from "../types/notification.types"
import type { NotificationRepository } from "../repositories/notification.repository"

export class NotificationService {
  constructor(private readonly notifications: NotificationRepository) {}

  async create(input: CreateNotificationInput): Promise<Notification> {
    return this.notifications.create(input)
  }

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

  async getForUser(id: string, userId: string): Promise<Notification> {
    const notification = await this.getById(id)

    if (notification.userId !== userId) {
      throw new AppError({
        code: "NOT_FOUND",
        message: `Notification ${id} was not found.`,
      })
    }

    return notification
  }

  async markReadForUser(id: string, userId: string): Promise<Notification> {
    await this.getForUser(id, userId)

    return this.notifications.markRead(id)
  }

  async deleteForUser(id: string, userId: string): Promise<void> {
    await this.getForUser(id, userId)

    await this.notifications.delete(id)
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
