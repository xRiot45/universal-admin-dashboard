"use client"

import { Trash2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { FilePreview } from "@/features/files/components/file-preview"
import { FileIcon } from "@/features/files/components/file-icon"
import type { FilePreview as FilePreviewState } from "@/features/files/hooks/use-file-previews"
import { getFolderBreadcrumbs } from "@/features/files/config/file-folders"
import { FILE_CATEGORY_META } from "@/features/files/config/file-meta"
import type { FileItem } from "@/features/files/types/file.types"
import { formatDate, formatDateTime } from "@/lib/utils/date"
import { formatFileSize } from "@/lib/utils/file-size"

export function FileDetailSheet({
  file,
  preview,
  ownerName,
  canDelete,
  onOpenChange,
  onDelete,
}: {
  file: FileItem | null
  preview?: FilePreviewState
  ownerName?: string
  canDelete: boolean
  onOpenChange: (open: boolean) => void
  onDelete: () => void
}) {
  const folder = getFolderBreadcrumbs(file?.folderId ?? null)

  return (
    <Sheet open={Boolean(file)} onOpenChange={onOpenChange}>
      <SheetContent className="overflow-y-auto sm:max-w-xl">
        {file ? (
          <>
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2 pr-8">
                <FileIcon category={file.category} />
                <span className="min-w-0 truncate">{file.name}</span>
              </SheetTitle>
              <SheetDescription>
                File metadata and session preview.
              </SheetDescription>
            </SheetHeader>

            <FilePreview file={file} preview={preview} />

            <dl className="grid gap-3 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">Folder</dt>
                <dd className="mt-0.5 font-medium">
                  {folder.length > 0
                    ? folder.map((item) => item.name).join(" / ")
                    : "All files"}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Category</dt>
                <dd className="mt-0.5 font-medium">
                  {FILE_CATEGORY_META[file.category].label}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Type</dt>
                <dd className="mt-0.5 font-medium">{file.mimeType}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Size</dt>
                <dd className="mt-0.5 font-medium tabular-nums">
                  {formatFileSize(file.size)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Owner</dt>
                <dd className="mt-0.5 font-medium">
                  {ownerName ?? file.ownerId}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Created</dt>
                <dd className="mt-0.5 font-medium">
                  {formatDate(file.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Updated</dt>
                <dd className="mt-0.5 font-medium">
                  {formatDateTime(file.updatedAt)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">File ID</dt>
                <dd className="mt-0.5 font-mono text-[10px]">{file.id}</dd>
              </div>
            </dl>

            <SheetFooter>
              {canDelete ? (
                <Button
                  variant="destructive"
                  className="h-11 sm:h-[var(--control-height)]"
                  onClick={onDelete}
                >
                  <Trash2Icon aria-hidden="true" />
                  Delete file
                </Button>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Your role can view files but not delete them.
                </p>
              )}
            </SheetFooter>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
