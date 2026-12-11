"use client"

import { XIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export interface ActiveFilterChip {
  id: string
  label: string
  onRemove: () => void
}

interface DataTableActiveFiltersProps {
  chips: ActiveFilterChip[]
  onClearAll: () => void
}

export function DataTableActiveFilters({
  chips,
  onClearAll,
}: DataTableActiveFiltersProps) {
  if (chips.length === 0) {
    return null
  }

  return (
    <div
      className="flex flex-wrap items-center gap-1.5 border-b border-border/70 px-3 pb-3 sm:px-4"
      role="group"
      aria-label="Active filters"
    >
      <span className="mr-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
        Filters
      </span>
      {chips.map((chip) => (
        <Badge
          key={chip.id}
          variant="outline"
          className="h-11 gap-0.5 rounded-md pr-1 pl-2.5 font-normal sm:h-7 sm:pr-0.5 sm:pl-2"
        >
          {chip.label}
          <button
            type="button"
            aria-label={`Remove ${chip.label} filter`}
            onClick={chip.onRemove}
            className="grid size-11 place-items-center rounded-[4px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none sm:size-6"
          >
            <XIcon aria-hidden="true" className="size-3" />
          </button>
        </Badge>
      ))}
      {chips.length > 1 ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 px-1.5 text-xs"
          onClick={onClearAll}
        >
          Clear all
        </Button>
      ) : null}
    </div>
  )
}
