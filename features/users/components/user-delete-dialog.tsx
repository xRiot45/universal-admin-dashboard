"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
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
import { useServices } from "@/composition/use-services"
import { useAuth } from "@/features/auth"
import { emitNotificationsChanged } from "@/features/notifications"
import type { User } from "@/features/users"
import { isDemoUser } from "@/features/users/utils/demo-users"
import { isAppError } from "@/lib/types/errors"

interface UserDeleteDialogProps {
  user: User
  open: boolean
  onOpenChange: (open: boolean) => void
  onDeleted?: () => void
  redirectTo?: string
}

export function UserDeleteDialog({
  user,
  open,
  onOpenChange,
  onDeleted,
  redirectTo,
}: UserDeleteDialogProps) {
  const services = useServices()
  const { user: actor } = useAuth()
  const router = useRouter()
  const [isDeleting, setIsDeleting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function handleDelete() {
    setIsDeleting(true)
    setError(null)

    try {
      await services.users.delete(user.id, { actorId: actor?.id })
      emitNotificationsChanged()
      toast.success(`${user.name} was deleted.`)
      onOpenChange(false)
      onDeleted?.()

      if (redirectTo) {
        router.push(redirectTo)
      }
    } catch (cause) {
      const message = isAppError(cause)
        ? cause.message
        : "The user could not be deleted."
      setError(message)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {user.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            This removes {user.email} from the workspace directory.
            Notifications and audit history must be clear before the account can
            be deleted. This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {isDemoUser(user.id) ? (
          <p className="rounded-lg border border-warning/25 bg-warning/5 px-3 py-2 text-xs leading-5 text-warning">
            Demo accounts are protected from deletion.
          </p>
        ) : null}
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
            onClick={handleDelete}
          >
            {isDeleting ? "Deleting..." : "Delete user"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
