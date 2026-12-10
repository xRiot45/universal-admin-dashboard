"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

interface DataTableBulkBarProps {
  count: number
  children: React.ReactNode
  className?: string
}

export function DataTableBulkBar({
  count,
  children,
  className,
}: DataTableBulkBarProps) {
  if (count === 0) {
    return null
  }

  return (
    <div
      role="region"
      aria-label="Bulk actions"
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 border-b border-border/70 bg-muted/45 px-3 py-2.5 sm:px-4",
        className
      )}
    >
      <p className="text-xs font-medium text-foreground">{count} selected</p>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  )
}
