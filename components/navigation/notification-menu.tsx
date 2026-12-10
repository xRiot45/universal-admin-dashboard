"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { BellIcon, CheckCheckIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { useServices } from "@/composition/use-services"
import { useAuth, usePermissions } from "@/features/auth"
import {
  NOTIFICATION_CATEGORY_META,
  NOTIFICATION_EMPTY_ICON,
} from "@/features/notifications/config/notification-meta"
import {
  emitNotificationsChanged,
  subscribeNotificationsChanged,
} from "@/features/notifications/utils/notification-events"
import type { Notification } from "@/features/notifications"
import { formatRelativeTime } from "@/lib/utils/date"
import { cn } from "@/lib/utils"

export function NotificationMenu() {
  const services = useServices()
  const { user } = useAuth()
  const { can } = usePermissions()
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [notifications, setNotifications] = React.useState<Notification[]>([])
  const [unread, setUnread] = React.useState(0)
  const [isLoading, setIsLoading] = React.useState(true)
  const canUpdate = can("notifications.update")

  const refresh = React.useCallback(async () => {
    if (!user) {
      setNotifications([])
      setUnread(0)
      setIsLoading(false)
      return
    }

    setIsLoading(true)

    try {
      const [latest, unreadCount] = await Promise.all([
        services.notifications.list(
          { userId: user.id },
          { page: 1, pageSize: 5 },
          [{ id: "createdAt", desc: true }]
        ),
        services.notifications.unreadCount(user.id),
      ])

      setNotifications(latest.data)
      setUnread(unreadCount)
    } catch {
      setNotifications([])
      setUnread(0)
    } finally {
      setIsLoading(false)
    }
  }, [services, user])

  React.useEffect(() => {
    // The menu refreshes from the mock database after mount and on open.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh()
  }, [refresh])

  React.useEffect(
    () => subscribeNotificationsChanged(() => void refresh()),
    [refresh]
  )

  async function markAllRead() {
    if (!user) {
      return
    }

    try {
      await services.notifications.markAllRead(user.id)
      emitNotificationsChanged()
      await refresh()
      toast.success("All notifications marked read.")
    } catch {
      toast.error("Notifications could not be marked read.")
    }
  }

  async function openNotification(notification: Notification) {
    if (canUpdate && !notification.read) {
      try {
        await services.notifications.markReadForUser(notification.id, user!.id)
        emitNotificationsChanged()
      } catch {
        // Navigation still proceeds when the read mutation fails.
      }
    }

    if (notification.href) {
      setOpen(false)
      router.push(notification.href)
    }
  }

  const EmptyIcon = NOTIFICATION_EMPTY_ICON

  return (
    <DropdownMenu
      open={open}
      onOpenChange={(next) => {
        setOpen(next)

        if (next) {
          void refresh()
        }
      }}
    >
      <DropdownMenuTrigger
        aria-label={
          unread > 0 ? `Notifications, ${unread} unread` : "Notifications"
        }
        render={
          <Button
            variant="ghost"
            size="icon"
            className="tap-target relative size-9 text-muted-foreground"
          />
        }
      >
        <BellIcon aria-hidden="true" className="size-4" />
        {unread > 0 ? (
          <span
            aria-hidden="true"
            className="absolute top-1 right-1 grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[9px] leading-4 font-semibold text-primary-foreground"
          >
            {unread > 9 ? "9+" : unread}
          </span>
        ) : null}
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-80 max-w-[calc(100vw-1rem)] p-0"
      >
        <div className="flex items-center justify-between gap-2 border-b border-border/60 px-3.5 py-2.5">
          <p className="text-sm font-medium">Notifications</p>
          <div className="flex items-center gap-1">
            {unread > 0 ? (
              <span className="text-[10px] font-medium text-muted-foreground tabular-nums">
                {unread} unread
              </span>
            ) : (
              <span className="text-[10px] text-muted-foreground">
                All caught up
              </span>
            )}
            {canUpdate && unread > 0 ? (
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label="Mark all notifications read"
                onClick={markAllRead}
              >
                <CheckCheckIcon aria-hidden="true" />
              </Button>
            ) : null}
          </div>
        </div>

        <div className="max-h-96 overflow-y-auto">
          {isLoading ? (
            <div className="space-y-2 p-3">
              {Array.from({ length: 3 }, (_, index) => (
                <div key={index} className="space-y-1.5">
                  <Skeleton className="h-3.5 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              ))}
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-8 text-center">
              <span className="grid size-10 place-items-center rounded-xl bg-muted/60 text-muted-foreground">
                <EmptyIcon aria-hidden="true" className="size-4.5" />
              </span>
              <p className="mt-3 text-sm font-medium text-foreground">
                No notifications yet.
              </p>
              <p className="mt-1 max-w-[15rem] text-xs leading-5 text-muted-foreground">
                Account, security, and workspace activity will appear here.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border/50">
              {notifications.map((notification) => {
                const meta = NOTIFICATION_CATEGORY_META[notification.category]
                const Icon = meta.icon

                return (
                  <li key={notification.id}>
                    <DropdownMenuItem
                      className="min-h-12 items-start gap-2.5 rounded-none px-3.5 py-2.5 focus:bg-muted/60"
                      onClick={() => void openNotification(notification)}
                    >
                      <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
                        <Icon aria-hidden="true" className="size-3.5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-2">
                          <span
                            className={cn(
                              "block truncate text-xs",
                              notification.read
                                ? "text-muted-foreground"
                                : "font-semibold text-foreground"
                            )}
                          >
                            {notification.read ? null : (
                              <span className="sr-only">Unread. </span>
                            )}
                            {notification.title}
                          </span>
                          <span className="shrink-0 text-[9px] whitespace-nowrap text-muted-foreground">
                            {formatRelativeTime(notification.createdAt)}
                          </span>
                        </span>
                        <span className="mt-0.5 line-clamp-2 block text-[10px] leading-4 text-muted-foreground">
                          {notification.message}
                        </span>
                        <span className="mt-1 block text-[9px] text-muted-foreground">
                          {meta.label}
                        </span>
                      </span>
                    </DropdownMenuItem>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="border-t border-border/60 p-1">
          <DropdownMenuItem
            render={<Link href="/notifications" />}
            className="min-h-10 justify-center rounded-md py-2 text-xs text-muted-foreground"
            onClick={() => setOpen(false)}
          >
            Open notification center
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
