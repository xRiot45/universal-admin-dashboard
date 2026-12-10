"use client"

import * as React from "react"
import {
  flexRender,
  functionalUpdate,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type ColumnDef,
  type PaginationState,
  type RowData,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table"
import { DatabaseIcon } from "lucide-react"

import { DataTableBulkBar } from "@/components/data-table/data-table-bulk-bar"
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header"
import { DataTablePagination } from "@/components/data-table/data-table-pagination"
import { ErrorState } from "@/components/feedback/error-state"
import { Checkbox } from "@/components/ui/checkbox"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

export const DATA_TABLE_FEATURES = tableFeatures({
  rowSelectionFeature,
  rowPaginationFeature,
  rowSortingFeature,
})

export type DataTableFeatures = typeof DATA_TABLE_FEATURES
export type DataTableColumn<TData extends RowData> = ColumnDef<
  DataTableFeatures,
  TData,
  // TanStack v9 keeps the cell value generic invariant across accessor columns.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  any
>

export interface DataTableProps<TData extends RowData> {
  columns: DataTableColumn<TData>[]
  data: TData[]
  rowCount: number
  pagination: PaginationState
  sorting?: SortingState
  rowSelection?: RowSelectionState
  isLoading?: boolean
  error?: string | null
  toolbar?: React.ReactNode
  bulkActions?: React.ReactNode
  emptyState?: React.ReactNode
  noResultsState?: React.ReactNode
  errorState?: React.ReactNode
  mobileRow?: (row: TData) => React.ReactNode
  getRowId: (row: TData) => string
  rowLabel?: (row: TData) => string
  onPaginationChange: (state: PaginationState) => void
  onSortingChange?: (state: SortingState) => void
  onRowSelectionChange?: (state: RowSelectionState) => void
  onRetry?: () => void
  isFiltered?: boolean
  ariaLabel?: string
}

export function DataTable<TData extends RowData>({
  columns,
  data,
  rowCount,
  pagination,
  sorting,
  rowSelection,
  isLoading = false,
  error,
  toolbar,
  bulkActions,
  emptyState,
  noResultsState,
  errorState,
  mobileRow,
  getRowId,
  rowLabel,
  onPaginationChange,
  onSortingChange,
  onRowSelectionChange,
  onRetry,
  isFiltered = false,
  ariaLabel = "Data table",
}: DataTableProps<TData>) {
  const selectionEnabled = Boolean(onRowSelectionChange)
  const sortingEnabled = Boolean(onSortingChange)

  const table = useTable({
    features: DATA_TABLE_FEATURES,
    columns,
    data,
    rowCount,
    getRowId,
    state: {
      pagination,
      sorting: sorting ?? [],
      rowSelection: rowSelection ?? {},
    },
    onPaginationChange: (updater) =>
      onPaginationChange(functionalUpdate(updater, pagination)),
    onSortingChange: onSortingChange
      ? (updater) => onSortingChange(functionalUpdate(updater, sorting ?? []))
      : undefined,
    onRowSelectionChange: onRowSelectionChange
      ? (updater) =>
          onRowSelectionChange(functionalUpdate(updater, rowSelection ?? {}))
      : undefined,
    enableRowSelection: selectionEnabled,
    enableSorting: sortingEnabled,
    manualPagination: true,
    manualSorting: true,
    autoResetPageIndex: false,
    autoResetSorting: false,
    autoResetAll: false,
  })

  const rows = table.getRowModel().rows
  const selectedCount = table.getSelectedRowIds().length
  const columnCount = columns.length + (selectionEnabled ? 1 : 0)

  if (error) {
    return (
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {toolbar}
        {errorState ?? (
          <ErrorState
            title="This list could not load"
            description={error}
            onRetry={onRetry}
            headingLevel="h2"
            className="m-4 border-0 bg-transparent py-12"
          />
        )}
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      {toolbar}
      {selectionEnabled ? (
        <DataTableBulkBar count={selectedCount}>{bulkActions}</DataTableBulkBar>
      ) : null}

      <div className={cn("md:block", mobileRow ? "hidden" : "block")}>
        <Table aria-label={ariaLabel} aria-busy={isLoading}>
          <TableCaption className="sr-only">{ariaLabel}</TableCaption>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="border-b border-border/70">
                {selectionEnabled ? (
                  <TableHead className="w-10 pr-0">
                    <Checkbox
                      aria-label="Select all rows on this page"
                      checked={table.getIsAllPageRowsSelected()}
                      indeterminate={
                        table.getIsSomePageRowsSelected() &&
                        !table.getIsAllPageRowsSelected()
                      }
                      onCheckedChange={(checked) =>
                        table.toggleAllPageRowsSelected(Boolean(checked))
                      }
                    />
                  </TableHead>
                ) : null}
                {headerGroup.headers.map((header) => {
                  const sorted = header.column.getIsSorted()
                  const align =
                    header.column.columnDef.meta &&
                    (
                      header.column.columnDef.meta as {
                        align?: "left" | "right"
                      }
                    ).align === "right"
                      ? "right"
                      : "left"

                  return (
                    <TableHead
                      key={header.id}
                      colSpan={header.colSpan}
                      aria-sort={
                        sorted === "asc"
                          ? "ascending"
                          : sorted === "desc"
                            ? "descending"
                            : "none"
                      }
                      className={cn(
                        align === "right" && "text-right",
                        "text-xs text-muted-foreground"
                      )}
                    >
                      {header.isPlaceholder ? null : (
                        <DataTableColumnHeader
                          title={flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                          canSort={sortingEnabled && header.column.getCanSort()}
                          isSorted={sorted}
                          onSort={header.column.getToggleSortingHandler()}
                          align={align}
                        />
                      )}
                    </TableHead>
                  )
                })}
              </tr>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from(
                { length: Math.min(pagination.pageSize, 8) },
                (_, i) => (
                  <TableRow key={`skeleton-${i}`}>
                    {Array.from({ length: columnCount }, (__, j) => (
                      <TableCell key={`cell-${i}-${j}`}>
                        <Skeleton className="h-5 w-full max-w-40" />
                      </TableCell>
                    ))}
                  </TableRow>
                )
              )
            ) : rows.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={columnCount} className="p-0">
                  <div className="px-4 py-10">
                    {isFiltered ? (noResultsState ?? emptyState) : emptyState}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() ? "selected" : undefined}
                  className="border-border/60"
                >
                  {selectionEnabled ? (
                    <TableCell className="w-10 pr-0">
                      <Checkbox
                        aria-label={`Select ${
                          rowLabel
                            ? rowLabel(row.original)
                            : getRowId(row.original)
                        }`}
                        checked={row.getIsSelected()}
                        onCheckedChange={(checked) =>
                          row.toggleSelected(Boolean(checked))
                        }
                      />
                    </TableCell>
                  ) : null}
                  {row.getAllCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={cn(
                        (cell.column.columnDef.meta as { align?: string })
                          ?.align === "right" && "text-right tabular-nums"
                      )}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {mobileRow ? (
        <ul
          className="divide-y divide-border/70 md:hidden"
          aria-busy={isLoading}
        >
          {isLoading ? (
            Array.from({ length: Math.min(pagination.pageSize, 5) }, (_, i) => (
              <li key={`mobile-skeleton-${i}`} className="space-y-2 p-4">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-8 w-full" />
              </li>
            ))
          ) : rows.length === 0 ? (
            <li className="p-4">
              {isFiltered ? (noResultsState ?? emptyState) : emptyState}
            </li>
          ) : (
            rows.map((row) => (
              <li
                key={row.id}
                className="flex items-start gap-3 p-4"
                data-state={row.getIsSelected() ? "selected" : undefined}
              >
                {selectionEnabled ? (
                  <Checkbox
                    className="mt-1"
                    aria-label={`Select ${
                      rowLabel ? rowLabel(row.original) : getRowId(row.original)
                    }`}
                    checked={row.getIsSelected()}
                    onCheckedChange={(checked) =>
                      row.toggleSelected(Boolean(checked))
                    }
                  />
                ) : null}
                <div className="min-w-0 flex-1">{mobileRow(row.original)}</div>
              </li>
            ))
          )}
        </ul>
      ) : null}

      {rowCount > 0 ? (
        <DataTablePagination
          pageIndex={pagination.pageIndex}
          pageSize={pagination.pageSize}
          rowCount={rowCount}
          pageCount={table.getPageCount()}
          canPreviousPage={table.getCanPreviousPage()}
          canNextPage={table.getCanNextPage()}
          onPreviousPage={() => table.previousPage()}
          onNextPage={() => table.nextPage()}
        />
      ) : null}

      {rows.length === 0 && !isLoading && !selectionEnabled ? (
        <div className="flex items-center justify-center gap-2 border-t border-border/60 px-4 py-3 text-xs text-muted-foreground">
          <DatabaseIcon aria-hidden="true" className="size-3.5" />
          <span>No records to show.</span>
        </div>
      ) : null}
    </div>
  )
}
