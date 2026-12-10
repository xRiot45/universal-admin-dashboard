"use client"

import * as React from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"
import { useServices } from "@/composition/use-services"
import { useAuth } from "@/features/auth"
import { FILE_FOLDERS } from "@/features/files/config/file-folders"
import { MAX_FILE_SIZE } from "@/features/files/schemas/file.schema"
import type { FilePreviewKind } from "@/features/files/types/file.types"
import { validateFileUpload } from "@/features/files/utils/file-validation"
import { isAppError } from "@/lib/types/errors"

export function FileUploadDialog({
  open,
  onOpenChange,
  folderId,
  onUploaded,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  folderId: string | null
  onUploaded: (
    fileId: string,
    file: File,
    previewKind: FilePreviewKind
  ) => Promise<void>
}) {
  const services = useServices()
  const { user } = useAuth()
  const [selected, setSelected] = React.useState<File | null>(null)
  const [targetFolder, setTargetFolder] = React.useState<string | null>(
    folderId
  )
  const [error, setError] = React.useState<string | null>(null)
  const [isUploading, setIsUploading] = React.useState(false)

  React.useEffect(() => {
    if (open) {
      // The dialog is remounted by its parent when a new upload opens.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTargetFolder(folderId)
      setSelected(null)
      setError(null)
    }
  }, [open, folderId])

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null
    setSelected(file)
    setError(null)

    if (file) {
      const validation = validateFileUpload(file, MAX_FILE_SIZE)

      if (!validation.valid) {
        setError(validation.error ?? "This file cannot be uploaded.")
      }
    }
  }

  async function submit() {
    if (!selected || !user) {
      setError("Choose a file first.")
      return
    }

    const validation = validateFileUpload(selected, MAX_FILE_SIZE)

    if (!validation.valid) {
      setError(validation.error ?? "This file cannot be uploaded.")
      return
    }

    setIsUploading(true)
    setError(null)

    try {
      const created = await services.files.create(
        {
          name: selected.name,
          folderId: targetFolder,
          category: validation.category,
          mimeType: selected.type || "application/octet-stream",
          size: selected.size,
          ownerId: user.id,
          previewKind: validation.previewKind,
        },
        { actorId: user.id }
      )

      await onUploaded(created.id, selected, validation.previewKind)
      toast.success(`${created.name} was uploaded.`)
      onOpenChange(false)
    } catch (cause) {
      setError(
        isAppError(cause) ? cause.message : "The file could not be uploaded."
      )
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload file</DialogTitle>
          <DialogDescription>
            Metadata is saved to the mock database. The file content stays in
            this browser session and is not persisted.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="file-upload">File</Label>
            <Input
              id="file-upload"
              type="file"
              accept=".png,.jpg,.jpeg,.webp,.gif,.pdf,.txt,.csv,.md"
              onChange={handleFileChange}
              className="h-11 cursor-pointer file:mr-2 file:cursor-pointer"
            />
            <p className="text-xs text-muted-foreground">
              Images, PDF, text, CSV, or Markdown. Maximum 5 MB.
            </p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="file-folder">Folder</Label>
            <Select
              value={targetFolder ?? "all"}
              onValueChange={(value) => {
                if (typeof value === "string") {
                  setTargetFolder(value === "all" ? null : value)
                }
              }}
            >
              <SelectTrigger
                id="file-folder"
                aria-label="Upload folder"
                className="h-11 w-full"
              >
                <span className="truncate">
                  {targetFolder
                    ? FILE_FOLDERS.find((folder) => folder.id === targetFolder)
                        ?.name
                    : "All files"}
                </span>
              </SelectTrigger>
              <SelectContent align="start">
                <SelectItem value="all">All files</SelectItem>
                {FILE_FOLDERS.map((folder) => (
                  <SelectItem key={folder.id} value={folder.id}>
                    {folder.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-2 text-xs leading-5 text-destructive"
            >
              {error}
            </p>
          ) : null}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            className="h-11 sm:h-[var(--control-height)]"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            className="h-11 sm:h-[var(--control-height)]"
            disabled={isUploading || !selected}
            onClick={submit}
          >
            {isUploading ? "Uploading..." : "Upload file"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
