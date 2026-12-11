"use client"

import * as React from "react"
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  LockIcon,
  RotateCcwIcon,
  SlidersHorizontalIcon,
} from "lucide-react"
import type { RowData } from "@tanstack/react-table"

import type { DataTableColumn } from "@/components/data-table/data-table"
import {
  getColumnId,
  type DataTableLayout,
} from "@/components/data-table/use-data-table-layout"
import { Button, buttonVariants } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

interface DataTableColumnMenuProps<TData extends RowData> {
  columns: DataTableColumn<TData>[]
  layout: DataTableLayout<TData>
  onClearSorting?: () => void
  disabled?: boolean
}

function getColumnLabel<TData extends RowData>(
  column: DataTableColumn<TData>
): string {
  if (column.meta?.exportLabel) {
    return column.meta.exportLabel
  }

  if (typeof column.header === "string") {
    return column.header
  }

  return getColumnId(column) ?? "Column"
}

export function DataTableColumnMenu<TData extends RowData>({
  columns,
  layout,
  onClearSorting,
  disabled,
}: DataTableColumnMenuProps<TData>) {
  const id = React.useId()
  const visibleDataIds = layout.columnOrder.filter((columnId) => {
    const column = columns.find((entry) => getColumnId(entry) === columnId)
    return (
      column &&
      column.enableHiding !== false &&
      layout.columnVisibility[columnId] !== false
    )
  })

  return (
    <Popover>
      <PopoverTrigger
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "h-11 gap-1.5 sm:h-[var(--control-height-sm)]"
        )}
        aria-label="Table columns"
        disabled={disabled}
      >
        <SlidersHorizontalIcon aria-hidden="true" />
        <span className="hidden lg:inline">Columns</span>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="max-h-[min(32rem,80vh)] w-[min(20rem,calc(100vw-2rem))] gap-0 overflow-y-auto p-0"
      >
        <PopoverHeader className="border-b border-border/70 px-4 py-3">
          <PopoverTitle>Table layout</PopoverTitle>
          <PopoverDescription>
            Choose fields and arrange their order.
          </PopoverDescription>
        </PopoverHeader>

        <div className="space-y-1 border-b border-border/70 p-2">
          <p className="px-2 py-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            Visible fields
          </p>
          {columns.map((column) => {
            const columnId = getColumnId(column)

            if (!columnId) {
              return null
            }

            const fixed = column.enableHiding === false
            const visible = layout.columnVisibility[columnId] !== false

            return (
              <label
                key={columnId}
                htmlFor={`${id}-${columnId}`}
                className={cn(
                  "flex min-h-9 cursor-pointer items-center gap-2 rounded-md px-2 text-sm transition-colors hover:bg-muted/60",
                  fixed && "cursor-default text-muted-foreground"
                )}
              >
                <Checkbox
                  id={`${id}-${columnId}`}
                  checked={visible}
                  disabled={fixed}
                  onCheckedChange={(checked) =>
                    layout.setColumnVisibility((current) => ({
                      ...current,
                      [columnId]: Boolean(checked),
                    }))
                  }
                />
                <span className="min-w-0 flex-1 truncate">
                  {getColumnLabel(column)}
                </span>
                {fixed ? (
                  <LockIcon
                    aria-label="Always visible"
                    className="size-3 text-muted-foreground/70"
                  />
                ) : null}
              </label>
            )
          })}
        </div>

        {visibleDataIds.length > 1 ? (
          <div className="space-y-1 border-b border-border/70 p-2">
            <p className="px-2 py-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
              Order
            </p>
            {visibleDataIds.map((columnId, index) => {
              const column = columns.find(
                (entry) => getColumnId(entry) === columnId
              )

              if (!column) {
                return null
              }

              return (
                <div
                  key={columnId}
                  className="flex min-h-9 items-center gap-1 rounded-md px-2 text-sm"
                >
                  <span className="min-w-0 flex-1 truncate">
                    {getColumnLabel(column)}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    className="max-sm:size-11"
                    aria-label={`Move ${getColumnLabel(column)} left`}
                    disabled={index === 0}
                    onClick={() => layout.moveColumn(columnId, "left")}
                  >
                    <ArrowLeftIcon aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    className="max-sm:size-11"
                    aria-label={`Move ${getColumnLabel(column)} right`}
                    disabled={index === visibleDataIds.length - 1}
                    onClick={() => layout.moveColumn(columnId, "right")}
                  >
                    <ArrowRightIcon aria-hidden="true" />
                  </Button>
                </div>
              )
            })}
          </div>
        ) : null}

        <div className="space-y-2 p-3">
          <p className="flex items-start gap-1.5 text-[11px] leading-4 text-muted-foreground">
            <ArrowUpIcon
              aria-hidden="true"
              className="mt-0.5 size-3 shrink-0"
            />
            <span>
              Click a header to sort. Hold Shift while clicking to sort by
              multiple columns.
            </span>
          </p>
          <div className="flex flex-wrap gap-2">
            {onClearSorting ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 px-2"
                onClick={onClearSorting}
              >
                <ArrowDownIcon aria-hidden="true" />
                Clear sorting
              </Button>
            ) : null}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 px-2"
              onClick={layout.reset}
            >
              <RotateCcwIcon aria-hidden="true" />
              Reset layout
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
