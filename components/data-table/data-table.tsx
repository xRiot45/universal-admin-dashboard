"use client"

import * as React from "react"
import {
  columnOrderingFeature,
  columnResizingFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  createPaginatedRowModel,
  createSortedRowModel,
  flexRender,
  functionalUpdate,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
  type CellData,
  type ColumnDef,
  type ColumnOrderState,
  type ColumnSizingState,
  type ColumnVisibilityState,
  type OnChangeFn,
  type PaginationState,
  type RowData,
  type RowSelectionState,
  type SortingState,
  type TableFeatures,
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

declare module "@tanstack/react-table" {
  interface ColumnMeta<
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    TFeatures extends TableFeatures,
    TData extends RowData,
    // Matches TanStack's generic shape; the value type is not used here.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    TValue extends CellData = CellData,
  > {
    align?: "left" | "right"
    exportLabel?: string
    exportValue?: (row: TData) => string | number | null | undefined
  }
}

export const DATA_TABLE_FEATURES = tableFeatures({
  rowSelectionFeature,
  rowPaginationFeature,
  rowSortingFeature,
  columnVisibilityFeature,
  columnSizingFeature,
  columnResizingFeature,
  columnOrderingFeature,
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    text: sortFn_text,
    datetime: sortFn_datetime,
  },
})

export type DataTableFeatures = typeof DATA_TABLE_FEATURES
export type DataTableColumn<TData extends RowData> = ColumnDef<
  DataTableFeatures,
  TData,
  // TanStack v9 keeps the cell value generic invariant across accessor columns.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  any
>

interface DataTableCommonProps<TData extends RowData> {
  columns: DataTableColumn<TData>[]
  data: TData[]
  getRowId: (row: TData) => string
  rowLabel?: (row: TData) => string
  isLoading?: boolean
  error?: string | null
  toolbar?: React.ReactNode
  bulkActions?: React.ReactNode
  emptyState?: React.ReactNode
  noResultsState?: React.ReactNode
  errorState?: React.ReactNode
  mobileRow?: (row: TData) => React.ReactNode
  onRetry?: () => void
  isFiltered?: boolean
  ariaLabel?: string
  enableMultiSort?: boolean
  columnVisibility?: ColumnVisibilityState
  columnOrder?: ColumnOrderState
  columnSizing?: ColumnSizingState
  onColumnVisibilityChange?: OnChangeFn<ColumnVisibilityState>
  onColumnOrderChange?: OnChangeFn<ColumnOrderState>
  onColumnSizingChange?: OnChangeFn<ColumnSizingState>
  enableColumnResizing?: boolean
}

interface DataTableServerProps {
  mode?: "server"
  rowCount: number
  pagination: PaginationState
  sorting?: SortingState
  rowSelection?: RowSelectionState
  onPaginationChange: (state: PaginationState) => void
  onSortingChange?: (state: SortingState) => void
  onRowSelectionChange?: (state: RowSelectionState) => void
}

interface DataTableClientProps {
  mode: "client"
  initialPageSize?: number
  sorting?: SortingState
  initialSorting?: SortingState
  rowSelection?: RowSelectionState
  onSortingChange?: (state: SortingState) => void
  onRowSelectionChange?: (state: RowSelectionState) => void
}

export type DataTableProps<TData extends RowData> =
  DataTableCommonProps<TData> & (DataTableServerProps | DataTableClientProps)

export function DataTable<TData extends RowData>(props: DataTableProps<TData>) {
  const {
    columns,
    data,
    getRowId,
    rowLabel,
    isLoading = false,
    error,
    toolbar,
    bulkActions,
    emptyState,
    noResultsState,
    errorState,
    mobileRow,
    onRetry,
    isFiltered = false,
    ariaLabel = "Data table",
    enableMultiSort = false,
    columnVisibility,
    columnOrder,
    columnSizing,
    onColumnVisibilityChange,
    onColumnOrderChange,
    onColumnSizingChange,
    enableColumnResizing,
  } = props

  const isClient = props.mode === "client"
  const serverProps = isClient ? null : (props as DataTableServerProps)
  const clientProps = isClient ? (props as DataTableClientProps) : null

  const [clientPagination, setClientPagination] =
    React.useState<PaginationState>({
      pageIndex: 0,
      pageSize: clientProps?.initialPageSize ?? 10,
    })
  const [clientSorting, setClientSorting] = React.useState<SortingState>(
    clientProps?.initialSorting ?? []
  )

  const effectiveClientPagination = React.useMemo(() => {
    const pageCount = Math.max(
      1,
      Math.ceil(data.length / clientPagination.pageSize)
    )

    return {
      ...clientPagination,
      pageIndex: Math.min(clientPagination.pageIndex, pageCount - 1),
    }
  }, [clientPagination, data.length])
  const pagination = isClient
    ? effectiveClientPagination
    : (serverProps?.pagination ?? { pageIndex: 0, pageSize: 10 })
  const sorting = isClient
    ? (clientProps?.sorting ?? clientSorting)
    : (serverProps?.sorting ?? [])
  const rowSelection =
    (isClient ? clientProps?.rowSelection : serverProps?.rowSelection) ?? {}
  const rowCount = isClient ? data.length : (serverProps?.rowCount ?? 0)
  const resizingEnabled = enableColumnResizing ?? Boolean(onColumnSizingChange)

  const handlePaginationChange: OnChangeFn<PaginationState> = (updater) => {
    if (isClient) {
      setClientPagination(functionalUpdate(updater, effectiveClientPagination))
      return
    }

    serverProps?.onPaginationChange(
      functionalUpdate(updater, serverProps.pagination)
    )
  }

  const handleSortingChange: OnChangeFn<SortingState> = (updater) => {
    const next = functionalUpdate(updater, sorting)

    if (isClient) {
      if (!clientProps?.sorting) {
        setClientSorting(next)
      }
      clientProps?.onSortingChange?.(next)
      return
    }

    serverProps?.onSortingChange?.(next)
  }

  const handleRowSelectionChange: OnChangeFn<RowSelectionState> = (updater) => {
    const next = functionalUpdate(updater, rowSelection)

    if (isClient) {
      clientProps?.onRowSelectionChange?.(next)
      return
    }

    serverProps?.onRowSelectionChange?.(next)
  }

  const selectionEnabled = Boolean(
    isClient
      ? clientProps?.onRowSelectionChange
      : serverProps?.onRowSelectionChange
  )
  const sortingEnabled = isClient
    ? Boolean(clientProps?.onSortingChange) || !clientProps?.sorting
    : Boolean(serverProps?.onSortingChange)

  const table = useTable({
    features: DATA_TABLE_FEATURES,
    columns,
    data,
    rowCount,
    getRowId,
    state: {
      pagination,
      sorting,
      rowSelection,
      columnVisibility,
      columnOrder,
      columnSizing,
    },
    onPaginationChange: handlePaginationChange,
    onSortingChange: sortingEnabled ? handleSortingChange : undefined,
    onRowSelectionChange: selectionEnabled
      ? handleRowSelectionChange
      : undefined,
    onColumnVisibilityChange,
    onColumnOrderChange,
    onColumnSizingChange,
    defaultColumn: {
      size: 160,
      minSize: 80,
      maxSize: 480,
    },
    manualPagination: !isClient,
    manualSorting: !isClient,
    columnResizeMode: "onChange",
    enableColumnResizing: resizingEnabled,
    enableRowSelection: selectionEnabled,
    enableSorting: sortingEnabled,
    enableMultiSort,
    autoResetPageIndex: isClient,
    autoResetSorting: false,
  })

  const rows = table.getRowModel().rows
  const selectedCount = table.getSelectedRowIds().length
  const columnCount =
    table.getVisibleLeafColumns().length + (selectionEnabled ? 1 : 0)
  const sortState = sortingEnabled ? sorting : []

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
        <Table
          aria-label={ariaLabel}
          aria-busy={isLoading}
          className={cn(resizingEnabled && "table-fixed")}
          style={
            resizingEnabled ? { minWidth: table.getTotalSize() } : undefined
          }
        >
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
                  const sortIndex = header.column.getSortIndex()
                  const sorted = header.column.getIsSorted()
                  const align =
                    (
                      header.column.columnDef.meta as
                        { align?: "left" | "right" } | undefined
                    )?.align === "right"
                      ? "right"
                      : "left"
                  const resizeLabel =
                    typeof header.column.columnDef.header === "string"
                      ? header.column.columnDef.header
                      : header.column.id

                  return (
                    <TableHead
                      key={header.id}
                      colSpan={header.colSpan}
                      aria-sort={
                        sorted && sortIndex === 0
                          ? sorted === "asc"
                            ? "ascending"
                            : "descending"
                          : undefined
                      }
                      style={
                        resizingEnabled
                          ? { width: header.getSize() }
                          : undefined
                      }
                      className={cn(
                        "relative",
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
                          sortIndex={sortIndex}
                          sortCount={sortState.length}
                          onSort={
                            sortingEnabled
                              ? header.column.getToggleSortingHandler()
                              : undefined
                          }
                          align={align}
                        />
                      )}
                      {resizingEnabled && header.column.getCanResize() ? (
                        <span
                          role="separator"
                          aria-label={`Resize ${resizeLabel} column`}
                          aria-orientation="vertical"
                          aria-valuenow={Math.round(header.getSize())}
                          aria-valuemin={header.column.columnDef.minSize ?? 80}
                          aria-valuemax={header.column.columnDef.maxSize ?? 480}
                          onMouseDown={header.getResizeHandler()}
                          onTouchStart={header.getResizeHandler()}
                          onDoubleClick={() => header.column.resetSize()}
                          onClick={(event) => event.stopPropagation()}
                          className={cn(
                            "absolute inset-y-1 -right-1 hidden w-3 cursor-col-resize touch-none rounded-full transition-colors select-none md:block",
                            header.column.getIsResizing()
                              ? "bg-primary"
                              : "bg-transparent hover:bg-border"
                          )}
                        />
                      ) : null}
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
                  {row.getVisibleCells().map((cell) => (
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
