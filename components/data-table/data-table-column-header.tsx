"use client"

import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from "lucide-react"

import { cn } from "@/lib/utils"

interface DataTableColumnHeaderProps {
  title: React.ReactNode
  canSort: boolean
  isSorted: false | "asc" | "desc"
  sortIndex?: number
  sortCount?: number
  onSort?: (event: unknown) => void
  align?: "left" | "right"
}

export function DataTableColumnHeader({
  title,
  canSort,
  isSorted,
  sortIndex = -1,
  sortCount = 0,
  onSort,
  align = "left",
}: DataTableColumnHeaderProps) {
  if (!canSort) {
    return <span className="block">{title}</span>
  }

  const SortIcon =
    isSorted === "asc"
      ? ArrowUpIcon
      : isSorted === "desc"
        ? ArrowDownIcon
        : ArrowUpDownIcon
  const showPriority = sortCount > 1 && sortIndex >= 0

  return (
    <button
      type="button"
      onClick={onSort}
      className={cn(
        "group -mx-1.5 inline-flex min-h-9 items-center gap-1.5 rounded-md px-1.5 text-left",
        "transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50",
        align === "right" && "flex-row-reverse text-right"
      )}
    >
      <span>{title}</span>
      <span className="inline-flex items-center gap-1">
        <SortIcon
          aria-hidden="true"
          className={cn(
            "size-3.5 shrink-0",
            isSorted
              ? "text-foreground"
              : "text-muted-foreground/60 group-hover:text-muted-foreground"
          )}
        />
        {showPriority ? (
          <span
            aria-hidden="true"
            className="grid size-4 place-items-center rounded-full bg-muted text-[9px] font-semibold text-foreground tabular-nums"
          >
            {sortIndex + 1}
          </span>
        ) : null}
      </span>
      <span className="sr-only">
        {isSorted === "asc"
          ? `Sorted ascending${
              showPriority ? `, priority ${sortIndex + 1}` : ""
            }. Activate to sort descending.`
          : isSorted === "desc"
            ? `Sorted descending${
                showPriority ? `, priority ${sortIndex + 1}` : ""
              }. Activate to clear sorting.`
            : "Not sorted. Activate to sort ascending. Hold Shift to sort by multiple columns."}
      </span>
    </button>
  )
}
