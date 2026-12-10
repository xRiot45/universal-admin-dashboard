"use client"

import * as React from "react"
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
import type { FileItem } from "@/features/files/types/file.types"
import { isAppError } from "@/lib/types/errors"

export function FileDeleteDialog({
  file,
  open,
  onOpenChange,
  onDeleted,
}: {
  file: FileItem | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onDeleted: (fileId: string) => void
}) {
  const services = useServices()
  const { user } = useAuth()
  const [isDeleting, setIsDeleting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function handleDelete() {
    if (!file || !user) {
      return
    }

    setIsDeleting(true)
    setError(null)

    try {
      await services.files.delete(file.id, { actorId: user.id })
      toast.success(`${file.name} was deleted.`)
      onOpenChange(false)
      onDeleted(file.id)
    } catch (cause) {
      setError(
        isAppError(cause) ? cause.message : "The file could not be deleted."
      )
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {file?.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            This removes the file metadata from the demo workspace. Seeded files
            return after a reset.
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
            onClick={handleDelete}
          >
            {isDeleting ? "Deleting..." : "Delete file"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
