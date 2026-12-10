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
import type { Role } from "@/features/roles"
import { isAppError } from "@/lib/types/errors"

interface RoleDeleteDialogProps {
  role: Role
  userCount: number
  open: boolean
  onOpenChange: (open: boolean) => void
  onDeleted?: () => void
  redirectTo?: string
}

export function RoleDeleteDialog({
  role,
  userCount,
  open,
  onOpenChange,
  onDeleted,
  redirectTo,
}: RoleDeleteDialogProps) {
  const services = useServices()
  const { user: actor } = useAuth()
  const router = useRouter()
  const [isDeleting, setIsDeleting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const isBuiltIn = !role.key.startsWith("custom_")

  async function handleDelete() {
    setIsDeleting(true)
    setError(null)

    try {
      await services.roles.delete(role.id, { actorId: actor?.id })
      emitNotificationsChanged()
      toast.success(`${role.name} was deleted.`)
      onOpenChange(false)
      onDeleted?.()

      if (redirectTo) {
        router.push(redirectTo)
      }
    } catch (cause) {
      setError(
        isAppError(cause) ? cause.message : "The role could not be deleted."
      )
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {role.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            This custom role is removed from the workspace. It can only be
            deleted when no users are assigned to it.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {isBuiltIn ? (
          <p className="rounded-lg border border-warning/25 bg-warning/5 px-3 py-2 text-xs leading-5 text-warning">
            Built-in roles, including Super Admin, cannot be deleted.
          </p>
        ) : userCount > 0 ? (
          <p className="rounded-lg border border-warning/25 bg-warning/5 px-3 py-2 text-xs leading-5 text-warning">
            {userCount} {userCount === 1 ? "user is" : "users are"} assigned to
            this role. Reassign them before deleting it.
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
            disabled={isDeleting || isBuiltIn || userCount > 0}
            onClick={handleDelete}
          >
            {isDeleting ? "Deleting..." : "Delete role"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
