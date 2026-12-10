"use client"

import { createColumnHelper } from "@tanstack/react-table"
import { EyeIcon } from "lucide-react"

import type {
  DataTableColumn,
  DataTableFeatures,
} from "@/components/data-table/data-table"
import { Button } from "@/components/ui/button"
import { FileIcon } from "@/features/files/components/file-icon"
import { FILE_CATEGORY_META } from "@/features/files/config/file-meta"
import type { FileItem } from "@/features/files/types/file.types"
import { formatDate } from "@/lib/utils/date"
import { formatFileSize } from "@/lib/utils/file-size"

const helper = createColumnHelper<DataTableFeatures, FileItem>()

export function createFileColumns(
  ownerNames: Map<string, string>,
  onOpen: (file: FileItem) => void
): DataTableColumn<FileItem>[] {
  return [
    helper.accessor("name", {
      header: "File",
      cell: ({ row }) => (
        <div className="flex min-w-0 items-center gap-2.5">
          <FileIcon category={row.original.category} />
          <div className="min-w-0">
            <p className="max-w-64 truncate text-sm font-medium">
              {row.original.name}
            </p>
            <p className="mt-0.5 text-[10px] text-muted-foreground">
              {FILE_CATEGORY_META[row.original.category].label}
            </p>
          </div>
        </div>
      ),
    }),
    helper.accessor((row) => row.folderId ?? "all", {
      id: "folder",
      header: "Folder",
      enableSorting: false,
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground">
          {row.original.folderId ?? "All files"}
        </span>
      ),
    }),
    helper.accessor("size", {
      header: "Size",
      meta: { align: "right" },
      cell: ({ getValue }) => (
        <span className="text-xs whitespace-nowrap tabular-nums">
          {formatFileSize(getValue())}
        </span>
      ),
    }),
    helper.accessor("ownerId", {
      header: "Owner",
      cell: ({ getValue }) => (
        <span className="text-xs text-muted-foreground">
          {ownerNames.get(getValue()) ?? getValue()}
        </span>
      ),
    }),
    helper.accessor("updatedAt", {
      header: "Updated",
      cell: ({ getValue }) => (
        <span className="text-xs whitespace-nowrap text-muted-foreground">
          {formatDate(getValue())}
        </span>
      ),
    }),
    helper.display({
      id: "actions",
      header: "Actions",
      enableSorting: false,
      meta: { align: "right" },
      cell: ({ row }) => (
        <div className="flex justify-end">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`View ${row.original.name}`}
            className="tap-target max-md:size-11"
            onClick={() => onOpen(row.original)}
          >
            <EyeIcon aria-hidden="true" />
          </Button>
        </div>
      ),
    }),
  ]
}
