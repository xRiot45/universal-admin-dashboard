"use client"

import * as React from "react"
import { SearchIcon } from "lucide-react"

import { DataTableActiveFilters } from "@/components/data-table/data-table-active-filters"
import { DataTableFacetedFilter } from "@/components/data-table/data-table-faceted-filter"
import { Input } from "@/components/ui/input"
import {
  TICKET_CATEGORY_OPTIONS,
  TICKET_PRIORITY_OPTIONS,
  TICKET_STATUS_OPTIONS,
} from "@/features/support/config/support-meta"
import type {
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from "@/features/support/types/support.types"

interface SupportToolbarProps {
  search: string
  statuses: TicketStatus[]
  priorities: TicketPriority[]
  categories: TicketCategory[]
  total: number
  onSearchChange: (value: string) => void
  onStatusesChange: (value: TicketStatus[]) => void
  onPrioritiesChange: (value: TicketPriority[]) => void
  onCategoriesChange: (value: TicketCategory[]) => void
  onClearFilters: () => void
  columnMenu?: React.ReactNode
  exportButton?: React.ReactNode
}

export function SupportToolbar({
  search,
  statuses,
  priorities,
  categories,
  total,
  onSearchChange,
  onStatusesChange,
  onPrioritiesChange,
  onCategoriesChange,
  onClearFilters,
  columnMenu,
  exportButton,
}: SupportToolbarProps) {
  const hasFilters = Boolean(
    search || statuses.length || priorities.length || categories.length
  )
  const labels = {
    status: new Map(
      TICKET_STATUS_OPTIONS.map((option) => [option.value, option.label])
    ),
    priority: new Map(
      TICKET_PRIORITY_OPTIONS.map((option) => [option.value, option.label])
    ),
    category: new Map(
      TICKET_CATEGORY_OPTIONS.map((option) => [option.value, option.label])
    ),
  }
  const chips = [
    ...statuses.map((status) => ({
      id: `status-${status}`,
      label: labels.status.get(status) ?? status,
      onRemove: () =>
        onStatusesChange(statuses.filter((entry) => entry !== status)),
    })),
    ...priorities.map((priority) => ({
      id: `priority-${priority}`,
      label: labels.priority.get(priority) ?? priority,
      onRemove: () =>
        onPrioritiesChange(priorities.filter((entry) => entry !== priority)),
    })),
    ...categories.map((category) => ({
      id: `category-${category}`,
      label: labels.category.get(category) ?? category,
      onRemove: () =>
        onCategoriesChange(categories.filter((entry) => entry !== category)),
    })),
  ]

  return (
    <div className="border-b border-border/70">
      <div className="flex flex-col gap-3 px-3 py-3 sm:px-4">
        <div className="flex flex-col gap-2 xl:flex-row xl:items-center xl:justify-between">
          <div className="relative w-full xl:max-w-sm">
            <SearchIcon
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search subject or ticket ID"
              aria-label="Search support tickets"
              className="h-11 pl-8 sm:h-[var(--control-height)]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="grid w-full grid-cols-2 items-center gap-2 sm:contents">
              <DataTableFacetedFilter
                label="Status"
                options={TICKET_STATUS_OPTIONS}
                selected={statuses}
                onChange={onStatusesChange}
              />
              <DataTableFacetedFilter
                label="Priority"
                options={TICKET_PRIORITY_OPTIONS}
                selected={priorities}
                onChange={onPrioritiesChange}
              />
              <DataTableFacetedFilter
                label="Category"
                options={TICKET_CATEGORY_OPTIONS}
                selected={categories}
                onChange={onCategoriesChange}
              />
            </div>
            <div className="flex w-full items-center justify-end gap-2 sm:contents">
              {columnMenu}
              {exportButton}
              {hasFilters ? (
                <button
                  type="button"
                  onClick={onClearFilters}
                  className="h-11 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none sm:h-9"
                >
                  Clear filters
                </button>
              ) : null}
            </div>
          </div>
        </div>
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {total} {total === 1 ? "ticket" : "tickets"}
          {hasFilters ? " matching the current filters" : " in this workspace"}
        </p>
      </div>
      <DataTableActiveFilters chips={chips} onClearAll={onClearFilters} />
    </div>
  )
}
