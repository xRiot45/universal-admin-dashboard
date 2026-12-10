"use client"

import Link from "next/link"
import { BellIcon, CheckCheckIcon, SearchIcon } from "lucide-react"
import { toast } from "sonner"

import { DataTable } from "@/components/data-table/data-table"
import { EmptyState } from "@/components/feedback/empty-state"
import { PageHeader } from "@/components/layout/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useServices } from "@/composition/use-services"
import { useAuth, usePermissions } from "@/features/auth"
import { NotificationPreferences } from "@/features/notifications/components/notification-preferences"
import { NotificationRowActions } from "@/features/notifications/components/notification-row-actions"
import { createNotificationColumns } from "@/features/notifications/components/notification-table"
import { NotificationToolbar } from "@/features/notifications/components/notification-toolbar"
import { NOTIFICATION_CATEGORY_META } from "@/features/notifications/config/notification-meta"
import { useNotifications } from "@/features/notifications/hooks/use-notifications"
import { emitNotificationsChanged } from "@/features/notifications/utils/notification-events"
import type { Notification } from "@/features/notifications"
import { formatDateTime, formatRelativeTime } from "@/lib/utils/date"

export function NotificationCenter() {
  const notifications = useNotifications()
  const { user } = useAuth()
  const { can } = usePermissions()
  const services = useServices()
  const canUpdate = can("notifications.update")
  const hasFilters = Boolean(
    notifications.query.search ||
    notifications.query.category ||
    notifications.query.read !== undefined
  )

  async function markAllRead() {
    if (!user) {
      return
    }

    try {
      const changed = await services.notifications.markAllRead(user.id)
      toast.success(
        changed === 0
          ? "Everything was already read."
          : `${changed} ${changed === 1 ? "notification" : "notifications"} marked read.`
      )
      emitNotificationsChanged()
      notifications.refresh()
    } catch {
      toast.error("Notifications could not be marked read.")
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Your inbox only. Every message here belongs to the signed-in account."
        actions={
          canUpdate ? (
            <Button
              variant="outline"
              className="h-11 sm:h-[var(--control-height)]"
              onClick={markAllRead}
            >
              <CheckCheckIcon aria-hidden="true" />
              Mark all read
            </Button>
          ) : undefined
        }
      />

      <DataTable
        ariaLabel="Your notifications"
        columns={createNotificationColumns(notifications.refresh)}
        data={notifications.data}
        rowCount={notifications.total}
        pagination={notifications.pagination}
        isLoading={notifications.isLoading}
        error={notifications.error?.message}
        onRetry={notifications.refresh}
        getRowId={(notification) => notification.id}
        isFiltered={hasFilters}
        toolbar={
          <NotificationToolbar
            search={notifications.query.search}
            category={notifications.query.category}
            read={notifications.query.read}
            total={notifications.total}
            onSearchChange={notifications.setSearch}
            onCategoryChange={notifications.setCategory}
            onReadChange={notifications.setRead}
            onClearFilters={notifications.clearFilters}
          />
        }
        emptyState={
          <EmptyState
            icon={BellIcon}
            title="Your inbox is clear"
            description="New account, security, billing, and support activity will appear here."
            className="border-0 bg-transparent py-6"
          />
        }
        noResultsState={
          <EmptyState
            icon={SearchIcon}
            title="No notifications match"
            description="Try a different search, category, or read state."
            action={
              <Button variant="outline" onClick={notifications.clearFilters}>
                Clear filters
              </Button>
            }
            className="border-0 bg-transparent py-6"
          />
        }
        mobileRow={(notification) => (
          <NotificationMobileRow
            notification={notification}
            onChanged={notifications.refresh}
          />
        )}
        onPaginationChange={(pagination) =>
          notifications.setPage(pagination.pageIndex + 1)
        }
      />

      <NotificationPreferences />

      <p className="text-center text-[10px] text-muted-foreground">
        Notification policy lives in{" "}
        <Link
          href="/settings/notifications"
          className="underline underline-offset-2 hover:text-foreground"
        >
          workspace settings
        </Link>
        . Personal preferences above are saved separately.
      </p>
    </div>
  )
}

function NotificationMobileRow({
  notification,
  onChanged,
}: {
  notification: Notification
  onChanged: () => void
}) {
  const meta = NOTIFICATION_CATEGORY_META[notification.category]
  const Icon = meta.icon

  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
        <Icon aria-hidden="true" className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p
            className={
              notification.read
                ? "text-sm text-muted-foreground"
                : "text-sm font-semibold"
            }
          >
            {notification.title}
          </p>
          <NotificationRowActions
            notification={notification}
            onChanged={onChanged}
          />
        </div>
        <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-muted-foreground">
          {notification.message}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <Badge
            variant={notification.read ? "outline" : "info"}
            className="h-5 rounded-md px-1.5 text-[10px] font-normal"
          >
            {notification.read ? "Read" : "Unread"}
          </Badge>
          <span className="text-[10px] text-muted-foreground">
            {meta.label}
          </span>
          <time
            dateTime={notification.createdAt}
            title={formatDateTime(notification.createdAt)}
            className="text-[10px] text-muted-foreground"
          >
            {formatRelativeTime(notification.createdAt)}
          </time>
        </div>
      </div>
    </div>
  )
}
