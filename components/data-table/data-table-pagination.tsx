"use client"

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

interface DataTablePaginationProps {
  pageIndex: number
  pageSize: number
  rowCount: number
  pageCount: number
  canPreviousPage: boolean
  canNextPage: boolean
  onPreviousPage: () => void
  onNextPage: () => void
}

export function DataTablePagination({
  pageIndex,
  pageSize,
  rowCount,
  pageCount,
  canPreviousPage,
  canNextPage,
  onPreviousPage,
  onNextPage,
}: DataTablePaginationProps) {
  const start = rowCount === 0 ? 0 : pageIndex * pageSize + 1
  const end = Math.min((pageIndex + 1) * pageSize, rowCount)

  return (
    <div className="flex flex-col gap-3 border-t border-border/70 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {rowCount === 0 ? "No rows" : `Showing ${start}-${end} of ${rowCount}`}
      </p>
      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <p className="text-xs font-medium text-muted-foreground">
          Page {pageCount === 0 ? 0 : pageIndex + 1} of {pageCount}
        </p>
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="icon-sm"
            className="tap-target max-sm:size-11"
            aria-label="Previous page"
            disabled={!canPreviousPage}
            onClick={onPreviousPage}
          >
            <ChevronLeftIcon aria-hidden="true" />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            className="tap-target max-sm:size-11"
            aria-label="Next page"
            disabled={!canNextPage}
            onClick={onNextPage}
          >
            <ChevronRightIcon aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  )
}
