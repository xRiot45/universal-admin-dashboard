"use client"

import {
  Grid2X2Icon,
  ListIcon,
  SearchIcon,
  UploadIcon,
  XIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"
import { FILE_CATEGORY_OPTIONS } from "@/features/files/config/file-meta"
import type { FileCategory } from "@/features/files/types/file.types"

export type FileViewMode = "grid" | "list"

export function FileToolbar({
  search,
  category,
  viewMode,
  total,
  canUpload,
  onSearchChange,
  onCategoryChange,
  onViewModeChange,
  onClearFilters,
  onUpload,
}: {
  search: string
  category?: FileCategory
  viewMode: FileViewMode
  total: number
  canUpload: boolean
  onSearchChange: (value: string) => void
  onCategoryChange: (value?: FileCategory) => void
  onViewModeChange: (value: FileViewMode) => void
  onClearFilters: () => void
  onUpload: () => void
}) {
  const hasFilters = Boolean(search || category)

  return (
    <div className="flex flex-col gap-3 border-b border-border/70 px-3 py-3 sm:px-4">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <SearchIcon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search files"
            aria-label="Search files"
            className="h-11 pl-8 sm:h-[var(--control-height)]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={category ?? "all"}
            onValueChange={(value) => {
              if (typeof value === "string") {
                onCategoryChange(
                  value === "all" ? undefined : (value as FileCategory)
                )
              }
            }}
          >
            <SelectTrigger
              aria-label="Filter files by category"
              className="h-11 sm:h-[var(--control-height)]"
            >
              <span className="text-muted-foreground">Category</span>
              <span className="font-medium">
                {category
                  ? FILE_CATEGORY_OPTIONS.find(
                      (item) => item.value === category
                    )?.label
                  : "All"}
              </span>
            </SelectTrigger>
            <SelectContent align="start">
              <SelectItem value="all">All categories</SelectItem>
              {FILE_CATEGORY_OPTIONS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div
            role="group"
            aria-label="File view"
            className="flex items-center gap-1 rounded-md border border-border/70 p-1"
          >
            <Button
              type="button"
              size="icon-sm"
              variant={viewMode === "grid" ? "secondary" : "ghost"}
              aria-label="Grid view"
              aria-pressed={viewMode === "grid"}
              className="max-sm:size-11"
              onClick={() => onViewModeChange("grid")}
            >
              <Grid2X2Icon aria-hidden="true" />
            </Button>
            <Button
              type="button"
              size="icon-sm"
              variant={viewMode === "list" ? "secondary" : "ghost"}
              aria-label="List view"
              aria-pressed={viewMode === "list"}
              className="max-sm:size-11"
              onClick={() => onViewModeChange("list")}
            >
              <ListIcon aria-hidden="true" />
            </Button>
          </div>

          {hasFilters ? (
            <Button
              variant="ghost"
              className="h-11 px-2 text-muted-foreground sm:h-[var(--control-height)]"
              onClick={onClearFilters}
            >
              <XIcon aria-hidden="true" />
              Clear filters
            </Button>
          ) : null}

          {canUpload ? (
            <Button className="h-11" onClick={onUpload}>
              <UploadIcon aria-hidden="true" />
              Upload
            </Button>
          ) : null}
        </div>
      </div>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {total} {total === 1 ? "file" : "files"}
        {hasFilters ? " matching the current filters" : " in this view"}
      </p>
    </div>
  )
}
