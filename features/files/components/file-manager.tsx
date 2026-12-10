"use client"

import * as React from "react"
import { EyeIcon, FileSearchIcon, SearchIcon } from "lucide-react"

import { DataTable } from "@/components/data-table/data-table"
import { DataTablePagination } from "@/components/data-table/data-table-pagination"
import { EmptyState } from "@/components/feedback/empty-state"
import { ErrorState } from "@/components/feedback/error-state"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { usePermissions } from "@/features/auth"
import { FileDeleteDialog } from "@/features/files/components/file-delete-dialog"
import { FileDetailSheet } from "@/features/files/components/file-detail-sheet"
import {
  FileBreadcrumbs,
  FileFolderMobileTrigger,
  FileFolderTree,
} from "@/features/files/components/file-folder-tree"
import { FileGrid } from "@/features/files/components/file-grid"
import { createFileColumns } from "@/features/files/components/file-list"
import {
  FileToolbar,
  type FileViewMode,
} from "@/features/files/components/file-toolbar"
import { FileUploadDialog } from "@/features/files/components/file-upload-dialog"
import { useFilePreviews } from "@/features/files/hooks/use-file-previews"
import { useFiles } from "@/features/files/hooks/use-files"
import type { FileItem } from "@/features/files/types/file.types"
import { useUserOptions } from "@/features/users/hooks/use-user-options"

export function FileManager() {
  const files = useFiles()
  const { can } = usePermissions()
  const { userById } = useUserOptions()
  const { previews, addPreview, removePreview } = useFilePreviews()
  const [viewMode, setViewMode] = React.useState<FileViewMode>("grid")
  const [selectedFile, setSelectedFile] = React.useState<FileItem | null>(null)
  const [uploadOpen, setUploadOpen] = React.useState(false)
  const [deleteOpen, setDeleteOpen] = React.useState(false)
  const [foldersOpen, setFoldersOpen] = React.useState(false)

  const canUpload = can("files.upload")
  const canDelete = can("files.delete")
  const ownerNames = React.useMemo(
    () =>
      new Map(
        Array.from(userById.values()).map((user) => [user.id, user.name])
      ),
    [userById]
  )
  const hasFilters = Boolean(files.query.search || files.query.category)
  const pageCount = Math.ceil(files.total / files.query.pageSize)

  function selectFolder(folderId: string | null) {
    files.setFolder(folderId)
    setFoldersOpen(false)
  }

  async function handleUploaded(
    fileId: string,
    file: File,
    previewKind: Parameters<typeof addPreview>[2]
  ) {
    await addPreview(fileId, file, previewKind)
    files.refresh()
  }

  const toolbar = (
    <FileToolbar
      search={files.query.search}
      category={files.query.category}
      viewMode={viewMode}
      total={files.total}
      canUpload={canUpload}
      onSearchChange={files.setSearch}
      onCategoryChange={files.setCategory}
      onViewModeChange={setViewMode}
      onClearFilters={files.clearFilters}
      onUpload={() => setUploadOpen(true)}
    />
  )

  const emptyState = (
    <EmptyState
      icon={FileSearchIcon}
      title={files.query.folderId ? "This folder is empty" : "No files yet"}
      description={
        canUpload
          ? "Upload a file to start filling this folder."
          : "There are no files in this view."
      }
      action={
        canUpload ? (
          <Button variant="outline" onClick={() => setUploadOpen(true)}>
            Upload file
          </Button>
        ) : null
      }
      className="border-0 bg-transparent py-6"
    />
  )

  const noResultsState = (
    <EmptyState
      icon={SearchIcon}
      title="No files match"
      description="Try a different search or category."
      action={
        <Button variant="outline" onClick={files.clearFilters}>
          Clear filters
        </Button>
      }
      className="border-0 bg-transparent py-6"
    />
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Files"
        description="Browse nested mock folders, upload metadata, and preview file content for this session."
      />

      <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-xl border border-border/70 bg-card p-3">
            <p className="px-2 pb-2 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
              Folders
            </p>
            <FileFolderTree
              currentFolderId={files.query.folderId ?? null}
              onSelect={selectFolder}
            />
          </div>
        </aside>

        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <FileBreadcrumbs
              folderId={files.query.folderId ?? null}
              onSelect={selectFolder}
            />
            <div className="lg:hidden">
              <FileFolderMobileTrigger onClick={() => setFoldersOpen(true)} />
            </div>
          </div>

          {viewMode === "list" ? (
            <DataTable
              ariaLabel="Workspace files"
              columns={createFileColumns(ownerNames, setSelectedFile)}
              data={files.data}
              rowCount={files.total}
              pagination={files.pagination}
              sorting={files.query.sort.map((item) => ({
                id: item.id,
                desc: item.desc,
              }))}
              isLoading={files.isLoading}
              error={files.error?.message}
              onRetry={files.refresh}
              getRowId={(file) => file.id}
              isFiltered={hasFilters}
              toolbar={toolbar}
              emptyState={emptyState}
              noResultsState={noResultsState}
              mobileRow={(file) => (
                <div className="flex items-start gap-2.5">
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      className="block max-w-full truncate text-left text-sm font-medium underline-offset-2 hover:underline"
                      onClick={() => setSelectedFile(file)}
                    >
                      {file.name}
                    </button>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {ownerNames.get(file.ownerId) ?? file.ownerId}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="tap-target max-md:size-11"
                    aria-label={`View ${file.name}`}
                    onClick={() => setSelectedFile(file)}
                  >
                    <EyeIcon aria-hidden="true" />
                  </Button>
                </div>
              )}
              onPaginationChange={(pagination) =>
                files.setPage(pagination.pageIndex + 1)
              }
              onSortingChange={files.setSort}
            />
          ) : (
            <div className="overflow-hidden rounded-xl border border-border bg-card">
              {toolbar}
              {files.isLoading ? (
                <div className="grid grid-cols-2 gap-3 p-3 sm:grid-cols-3 sm:p-4 xl:grid-cols-4">
                  {Array.from({ length: 8 }, (_, index) => (
                    <div
                      key={index}
                      className="h-36 animate-pulse rounded-xl bg-muted"
                    />
                  ))}
                </div>
              ) : files.error ? (
                <div className="px-4 py-6">
                  <ErrorState
                    title="Files could not load"
                    description={files.error.message}
                    onRetry={files.refresh}
                    headingLevel="h2"
                    className="border-0 bg-transparent py-6"
                  />
                </div>
              ) : files.data.length === 0 ? (
                <div className="px-4">
                  {hasFilters ? noResultsState : emptyState}
                </div>
              ) : (
                <FileGrid
                  files={files.data}
                  ownerNames={ownerNames}
                  onOpen={setSelectedFile}
                />
              )}
              {files.total > 0 ? (
                <DataTablePagination
                  pageIndex={files.pagination.pageIndex}
                  pageSize={files.query.pageSize}
                  rowCount={files.total}
                  pageCount={pageCount}
                  canPreviousPage={files.query.page > 1}
                  canNextPage={files.query.page < pageCount}
                  onPreviousPage={() => files.setPage(files.query.page - 1)}
                  onNextPage={() => files.setPage(files.query.page + 1)}
                />
              ) : null}
            </div>
          )}
        </div>
      </div>

      <Sheet open={foldersOpen} onOpenChange={setFoldersOpen}>
        <SheetContent side="left" className="w-80 max-w-[85vw]">
          <SheetHeader>
            <SheetTitle>Folders</SheetTitle>
            <SheetDescription>Choose a folder to browse.</SheetDescription>
          </SheetHeader>
          <FileFolderTree
            currentFolderId={files.query.folderId ?? null}
            onSelect={selectFolder}
          />
        </SheetContent>
      </Sheet>

      <FileUploadDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        folderId={files.query.folderId ?? null}
        onUploaded={handleUploaded}
      />

      <FileDetailSheet
        file={selectedFile}
        preview={selectedFile ? previews[selectedFile.id] : undefined}
        ownerName={
          selectedFile ? ownerNames.get(selectedFile.ownerId) : undefined
        }
        canDelete={canDelete}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedFile(null)
          }
        }}
        onDelete={() => setDeleteOpen(true)}
      />

      <FileDeleteDialog
        file={selectedFile}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onDeleted={(fileId) => {
          removePreview(fileId)
          setSelectedFile(null)
          files.refresh()
        }}
      />
    </div>
  )
}
