"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  CheckIcon,
  ExternalLinkIcon,
  MoreHorizontalIcon,
  Trash2Icon,
} from "lucide-react"
import { toast } from "sonner"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useServices } from "@/composition/use-services"
import { useAuth, usePermissions } from "@/features/auth"
import { emitNotificationsChanged } from "@/features/notifications/utils/notification-events"
import type { Notification } from "@/features/notifications"
import { isAppError } from "@/lib/types/errors"

interface NotificationRowActionsProps {
  notification: Notification
  onChanged: () => void
}

export function NotificationRowActions({
  notification,
  onChanged,
}: NotificationRowActionsProps) {
  const services = useServices()
  const { user } = useAuth()
  const { can } = usePermissions()
  const router = useRouter()
  const [deleteOpen, setDeleteOpen] = React.useState(false)
  const [isDeleting, setIsDeleting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function markRead() {
    if (!user || notification.read) {
      return
    }

    try {
      await services.notifications.markReadForUser(notification.id, user.id)
      emitNotificationsChanged()
      onChanged()
    } catch {
      toast.error("The notification could not be marked read.")
    }
  }

  async function remove() {
    if (!user) {
      return
    }

    setIsDeleting(true)
    setError(null)

    try {
      await services.notifications.deleteForUser(notification.id, user.id)
      toast.success("Notification deleted.")
      setDeleteOpen(false)
      emitNotificationsChanged()
      onChanged()
    } catch (cause) {
      setError(
        isAppError(cause)
          ? cause.message
          : "The notification could not be deleted."
      )
    } finally {
      setIsDeleting(false)
    }
  }

  const canUpdate = can("notifications.update")
  const canDelete = can("notifications.delete")

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`Actions for ${notification.title}`}
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              className="tap-target max-md:size-11"
            />
          }
        >
          <MoreHorizontalIcon aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          {notification.href ? (
            <DropdownMenuItem
              className="min-h-10"
              onClick={() => {
                void markRead()
                router.push(notification.href!)
              }}
            >
              <ExternalLinkIcon aria-hidden="true" />
              Open link
            </DropdownMenuItem>
          ) : null}
          {canUpdate && !notification.read ? (
            <DropdownMenuItem className="min-h-10" onClick={markRead}>
              <CheckIcon aria-hidden="true" />
              Mark as read
            </DropdownMenuItem>
          ) : null}
          {canDelete ? (
            <>
              {notification.href || (canUpdate && !notification.read) ? (
                <DropdownMenuSeparator />
              ) : null}
              <DropdownMenuItem
                variant="destructive"
                className="min-h-10"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2Icon aria-hidden="true" />
                Delete
              </DropdownMenuItem>
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this notification?</AlertDialogTitle>
            <AlertDialogDescription>
              {notification.title} will be removed from your inbox. This cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {error ? (
            <p
              role="alert"
              className="rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-2 text-xs leading-5 text-destructive"
            >
              {error}
            </p>
          ) : null}
          <AlertDialogFooter>
            <AlertDialogCancel className="h-11 sm:h-[var(--control-height)]">
              Cancel
            </AlertDialogCancel>
            <Button
              variant="destructive"
              className="h-11 sm:h-[var(--control-height)]"
              disabled={isDeleting}
              onClick={remove}
            >
              {isDeleting ? "Deleting..." : "Delete notification"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
