"use client"

import { SearchIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"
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

export function SupportToolbar({
  search,
  status,
  priority,
  category,
  total,
  onSearchChange,
  onStatusChange,
  onPriorityChange,
  onCategoryChange,
  onClearFilters,
}: {
  search: string
  status?: TicketStatus
  priority?: TicketPriority
  category?: TicketCategory
  total: number
  onSearchChange: (value: string) => void
  onStatusChange: (value?: TicketStatus) => void
  onPriorityChange: (value?: TicketPriority) => void
  onCategoryChange: (value?: TicketCategory) => void
  onClearFilters: () => void
}) {
  const hasFilters = Boolean(search || status || priority || category)

  return (
    <div className="flex flex-col gap-3 border-b border-border/70 px-3 py-3 sm:px-4">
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
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:flex xl:flex-wrap">
          <Select
            value={status ?? "all"}
            onValueChange={(value) => {
              if (typeof value === "string") {
                onStatusChange(
                  value === "all" ? undefined : (value as TicketStatus)
                )
              }
            }}
          >
            <SelectTrigger
              aria-label="Filter by ticket status"
              className="h-11 w-full xl:w-36"
            >
              <span className="text-muted-foreground">Status</span>
              <span className="font-medium">
                {status
                  ? TICKET_STATUS_OPTIONS.find((item) => item.value === status)
                      ?.label
                  : "All"}
              </span>
            </SelectTrigger>
            <SelectContent align="start">
              <SelectItem value="all">All statuses</SelectItem>
              {TICKET_STATUS_OPTIONS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={priority ?? "all"}
            onValueChange={(value) => {
              if (typeof value === "string") {
                onPriorityChange(
                  value === "all" ? undefined : (value as TicketPriority)
                )
              }
            }}
          >
            <SelectTrigger
              aria-label="Filter by ticket priority"
              className="h-11 w-full xl:w-36"
            >
              <span className="text-muted-foreground">Priority</span>
              <span className="font-medium">
                {priority
                  ? TICKET_PRIORITY_OPTIONS.find(
                      (item) => item.value === priority
                    )?.label
                  : "All"}
              </span>
            </SelectTrigger>
            <SelectContent align="start">
              <SelectItem value="all">All priorities</SelectItem>
              {TICKET_PRIORITY_OPTIONS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={category ?? "all"}
            onValueChange={(value) => {
              if (typeof value === "string") {
                onCategoryChange(
                  value === "all" ? undefined : (value as TicketCategory)
                )
              }
            }}
          >
            <SelectTrigger
              aria-label="Filter by ticket category"
              className="h-11 w-full xl:w-40"
            >
              <span className="text-muted-foreground">Category</span>
              <span className="font-medium">
                {category
                  ? TICKET_CATEGORY_OPTIONS.find(
                      (item) => item.value === category
                    )?.label
                  : "All"}
              </span>
            </SelectTrigger>
            <SelectContent align="start">
              <SelectItem value="all">All categories</SelectItem>
              {TICKET_CATEGORY_OPTIONS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasFilters ? (
            <Button
              variant="ghost"
              className="h-11 px-2 text-muted-foreground"
              onClick={onClearFilters}
            >
              <XIcon aria-hidden="true" />
              Clear filters
            </Button>
          ) : null}
        </div>
      </div>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {total} {total === 1 ? "ticket" : "tickets"}
        {hasFilters ? " matching the current filters" : " in the workspace"}
      </p>
    </div>
  )
}
