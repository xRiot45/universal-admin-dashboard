"use client"

import { ChevronRightIcon, FolderIcon, FoldersIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  buildFolderTree,
  getFolderBreadcrumbs,
} from "@/features/files/config/file-folders"
import type { FileFolderNode } from "@/features/files/config/file-folders"
import { cn } from "@/lib/utils"

export function FileFolderTree({
  currentFolderId,
  onSelect,
}: {
  currentFolderId: string | null
  onSelect: (folderId: string | null) => void
}) {
  const tree = buildFolderTree()

  return (
    <div className="space-y-1">
      <button
        type="button"
        aria-current={currentFolderId === null ? "true" : undefined}
        onClick={() => onSelect(null)}
        className={cn(
          "flex min-h-10 w-full items-center gap-2 rounded-md px-2 text-left text-sm transition-colors",
          currentFolderId === null
            ? "bg-muted font-medium text-foreground"
            : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
        )}
      >
        <FoldersIcon aria-hidden="true" className="size-4" />
        All files
      </button>
      {tree.map((node) => (
        <FolderNode
          key={node.id}
          node={node}
          depth={0}
          currentFolderId={currentFolderId}
          onSelect={onSelect}
        />
      ))}
    </div>
  )
}

function FolderNode({
  node,
  depth,
  currentFolderId,
  onSelect,
}: {
  node: FileFolderNode
  depth: number
  currentFolderId: string | null
  onSelect: (folderId: string | null) => void
}) {
  const active = currentFolderId === node.id

  return (
    <div>
      <button
        type="button"
        aria-current={active ? "true" : undefined}
        onClick={() => onSelect(node.id)}
        style={{ paddingLeft: `${8 + depth * 16}px` }}
        className={cn(
          "flex min-h-10 w-full items-center gap-2 rounded-md pr-2 text-left text-sm transition-colors",
          active
            ? "bg-muted font-medium text-foreground"
            : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
        )}
      >
        <FolderIcon aria-hidden="true" className="size-4 shrink-0" />
        <span className="truncate">{node.name}</span>
      </button>
      {node.children.length > 0 ? (
        <div className="mt-1 space-y-1">
          {node.children.map((child) => (
            <FolderNode
              key={child.id}
              node={child}
              depth={depth + 1}
              currentFolderId={currentFolderId}
              onSelect={onSelect}
            />
          ))}
        </div>
      ) : null}
    </div>
  )
}

export function FileBreadcrumbs({
  folderId,
  onSelect,
}: {
  folderId: string | null
  onSelect: (folderId: string | null) => void
}) {
  const breadcrumbs = getFolderBreadcrumbs(folderId)

  return (
    <nav aria-label="File folder breadcrumb" className="min-w-0">
      <ol className="flex min-w-0 flex-wrap items-center gap-1 text-xs">
        <li>
          <button
            type="button"
            onClick={() => onSelect(null)}
            className="rounded-sm text-muted-foreground underline-offset-2 hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            All files
          </button>
        </li>
        {breadcrumbs.map((folder, index) => (
          <li key={folder.id} className="flex items-center gap-1">
            <ChevronRightIcon
              aria-hidden="true"
              className="size-3 text-muted-foreground"
            />
            {index === breadcrumbs.length - 1 ? (
              <span aria-current="page" className="font-medium text-foreground">
                {folder.name}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onSelect(folder.id)}
                className="rounded-sm text-muted-foreground underline-offset-2 hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                {folder.name}
              </button>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

export function FileFolderMobileTrigger({ onClick }: { onClick: () => void }) {
  return (
    <Button type="button" variant="outline" className="h-11" onClick={onClick}>
      <FoldersIcon aria-hidden="true" />
      Folders
    </Button>
  )
}
