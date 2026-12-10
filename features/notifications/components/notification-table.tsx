"use client"

import { createColumnHelper } from "@tanstack/react-table"

import type {
  DataTableColumn,
  DataTableFeatures,
} from "@/components/data-table/data-table"
import { Badge } from "@/components/ui/badge"
import { NOTIFICATION_CATEGORY_META } from "@/features/notifications/config/notification-meta"
import { NotificationRowActions } from "@/features/notifications/components/notification-row-actions"
import type { Notification } from "@/features/notifications"
import { formatDateTime, formatRelativeTime } from "@/lib/utils/date"

const helper = createColumnHelper<DataTableFeatures, Notification>()

export function createNotificationColumns(
  onChanged: () => void
): DataTableColumn<Notification>[] {
  return [
    helper.display({
      id: "notification",
      header: "Notification",
      cell: ({ row }) => {
        const notification = row.original
        const meta = NOTIFICATION_CATEGORY_META[notification.category]
        const Icon = meta.icon

        return (
          <div className="flex min-w-0 items-start gap-2.5">
            <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
              <Icon aria-hidden="true" className="size-4" />
            </span>
            <div className="min-w-0">
              <p
                className={
                  notification.read
                    ? "max-w-80 truncate text-sm text-muted-foreground"
                    : "max-w-80 truncate text-sm font-semibold text-foreground"
                }
              >
                {notification.title}
              </p>
              <p className="mt-0.5 line-clamp-2 max-w-md text-xs leading-5 text-muted-foreground">
                {notification.message}
              </p>
            </div>
          </div>
        )
      },
    }),
    helper.display({
      id: "category",
      header: "Category",
      cell: ({ row }) => (
        <Badge
          variant="outline"
          className="h-5.5 rounded-md px-1.5 text-[10px] font-normal"
        >
          {NOTIFICATION_CATEGORY_META[row.original.category].label}
        </Badge>
      ),
    }),
    helper.display({
      id: "state",
      header: "State",
      cell: ({ row }) => (
        <Badge
          variant={row.original.read ? "outline" : "info"}
          className="h-5.5 rounded-md px-1.5 text-[10px] font-medium"
        >
          {row.original.read ? "Read" : "Unread"}
        </Badge>
      ),
    }),
    helper.display({
      id: "created",
      header: "Received",
      cell: ({ row }) => (
        <time
          dateTime={row.original.createdAt}
          title={formatDateTime(row.original.createdAt)}
          className="text-xs whitespace-nowrap text-muted-foreground"
        >
          {formatRelativeTime(row.original.createdAt)}
        </time>
      ),
    }),
    helper.display({
      id: "actions",
      header: "Actions",
      meta: { align: "right" },
      cell: ({ row }) => (
        <div className="flex justify-end">
          <NotificationRowActions
            notification={row.original}
            onChanged={onChanged}
          />
        </div>
      ),
    }),
  ]
}
