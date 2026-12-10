import type {
  PaginatedResult,
  PaginationParams,
  SortParams,
} from "@/lib/types/data"

import type {
  CreateNotificationInput,
  Notification,
  NotificationFilters,
} from "../types/notification.types"

export interface NotificationRepository {
  findAll(
    filters: NotificationFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<Notification>>

  findById(id: string): Promise<Notification | null>
  create(input: CreateNotificationInput): Promise<Notification>
  markRead(id: string): Promise<Notification>
  markAllRead(userId?: string): Promise<number>
  unreadCount(userId?: string): Promise<number>
  delete(id: string): Promise<void>
}
