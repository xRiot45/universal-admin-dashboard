"use client"

import * as React from "react"
import { CheckIcon, CircleSlashIcon, PauseIcon } from "lucide-react"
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
import type { UserStatus } from "@/features/users"
import { applyBulkStatus } from "@/features/users/utils/bulk-status"

interface UserBulkActionsProps {
  selectedIds: string[]
  onComplete: () => void
}

export function UserBulkActions({
  selectedIds,
  onComplete,
}: UserBulkActionsProps) {
  const services = useServices()
  const { user: actor } = useAuth()
  const [pending, setPending] = React.useState<UserStatus | null>(null)
  const [confirmSuspend, setConfirmSuspend] = React.useState(false)

  async function applyStatus(status: UserStatus) {
    setPending(status)

    const result = await applyBulkStatus(selectedIds, status, (id, next) =>
      services.users.setStatus(id, next, { actorId: actor?.id })
    )
    const { succeeded, failed } = result

    setPending(null)
    setConfirmSuspend(false)

    if (failed.length === 0) {
      toast.success(
        `${succeeded.length} ${
          succeeded.length === 1 ? "user" : "users"
        } updated.`
      )
    } else {
      toast.warning(
        `${succeeded.length} updated, ${failed.length} failed. ${failed[0]?.message ?? ""}`
      )
    }

    emitNotificationsChanged()
    onComplete()
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="h-11 sm:h-9"
        disabled={pending !== null}
        onClick={() => applyStatus("active")}
      >
        <CheckIcon aria-hidden="true" />
        Activate
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="h-11 sm:h-9"
        disabled={pending !== null}
        onClick={() => applyStatus("inactive")}
      >
        <PauseIcon aria-hidden="true" />
        Inactive
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="h-11 sm:h-9"
        disabled={pending !== null}
        onClick={() => setConfirmSuspend(true)}
      >
        <CircleSlashIcon aria-hidden="true" />
        Suspend
      </Button>

      <AlertDialog open={confirmSuspend} onOpenChange={setConfirmSuspend}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Suspend {selectedIds.length}{" "}
              {selectedIds.length === 1 ? "user" : "users"}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Suspended users keep their data but cannot sign in until their
              status changes back to active. This demo applies the change to the
              directory immediately.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-11 sm:h-[var(--control-height)]">
              Cancel
            </AlertDialogCancel>
            <Button
              variant="destructive"
              className="h-11 sm:h-[var(--control-height)]"
              disabled={pending !== null}
              onClick={() => applyStatus("suspended")}
            >
              {pending === "suspended" ? "Suspending..." : "Suspend users"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
