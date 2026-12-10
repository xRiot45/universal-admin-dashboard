"use client"

import { FileIcon } from "@/features/files/components/file-icon"
import { getFolderById } from "@/features/files/config/file-folders"
import type { FileItem } from "@/features/files/types/file.types"
import { formatFileSize } from "@/lib/utils/file-size"
import { formatDate } from "@/lib/utils/date"

export function FileGrid({
  files,
  ownerNames,
  onOpen,
}: {
  files: FileItem[]
  ownerNames: Map<string, string>
  onOpen: (file: FileItem) => void
}) {
  return (
    <div className="grid grid-cols-2 gap-3 p-3 sm:grid-cols-3 sm:p-4 xl:grid-cols-4">
      {files.map((file) => (
        <button
          key={file.id}
          type="button"
          onClick={() => onOpen(file)}
          className="group flex min-h-36 flex-col items-start gap-3 rounded-xl border border-border/70 bg-card p-3 text-left transition-[border-color,transform,background-color] duration-150 hover:-translate-y-0.5 hover:border-border hover:bg-muted/25 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none active:translate-y-0"
        >
          <span className="flex w-full items-start justify-between gap-2">
            <FileIcon category={file.category} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="line-clamp-2 text-xs font-medium break-words">
              {file.name}
            </span>
            <span className="mt-1 block text-[10px] text-muted-foreground">
              {getFolderById(file.folderId)?.name ?? "All files"} ·{" "}
              {formatFileSize(file.size)}
            </span>
            <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">
              {ownerNames.get(file.ownerId) ?? file.ownerId} ·{" "}
              {formatDate(file.updatedAt)}
            </span>
          </span>
          <span className="sr-only">Open file details</span>
        </button>
      ))}
    </div>
  )
}
