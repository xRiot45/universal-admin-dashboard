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
  NOTIFICATION_CATEGORY_OPTIONS,
  NOTIFICATION_CATEGORY_META,
} from "@/features/notifications/config/notification-meta"
import type { NotificationCategory } from "@/features/notifications"

interface NotificationToolbarProps {
  search: string
  category?: NotificationCategory
  read?: boolean
  total: number
  onSearchChange: (value: string) => void
  onCategoryChange: (value?: NotificationCategory) => void
  onReadChange: (value?: boolean) => void
  onClearFilters: () => void
}

const READ_OPTIONS = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "read", label: "Read" },
] as const

export function NotificationToolbar({
  search,
  category,
  read,
  total,
  onSearchChange,
  onCategoryChange,
  onReadChange,
  onClearFilters,
}: NotificationToolbarProps) {
  const hasFilters = Boolean(search || category || read !== undefined)
  const readValue = read === undefined ? "all" : read ? "read" : "unread"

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
            placeholder="Search title or message"
            aria-label="Search notifications by title or message"
            className="h-11 pl-8 sm:h-[var(--control-height)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={category ?? "all"}
            onValueChange={(value) => {
              if (typeof value === "string") {
                onCategoryChange(
                  value === "all" ? undefined : (value as NotificationCategory)
                )
              }
            }}
          >
            <SelectTrigger
              aria-label="Filter by category"
              className="h-11 sm:h-[var(--control-height)]"
            >
              <span className="text-muted-foreground">Category</span>
              <span className="font-medium">
                {category ? NOTIFICATION_CATEGORY_META[category].label : "All"}
              </span>
            </SelectTrigger>
            <SelectContent align="start">
              <SelectItem value="all">All categories</SelectItem>
              {NOTIFICATION_CATEGORY_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={readValue}
            onValueChange={(value) => {
              if (typeof value !== "string") {
                return
              }

              onReadChange(value === "all" ? undefined : value === "read")
            }}
          >
            <SelectTrigger
              aria-label="Filter by read state"
              className="h-11 sm:h-[var(--control-height)]"
            >
              <span className="text-muted-foreground">State</span>
              <span className="font-medium">
                {READ_OPTIONS.find((option) => option.value === readValue)
                  ?.label ?? "All"}
              </span>
            </SelectTrigger>
            <SelectContent align="start">
              {READ_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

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
        </div>
      </div>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {total} {total === 1 ? "notification" : "notifications"}
        {hasFilters ? " matching the current filters" : " in your inbox"}
      </p>
    </div>
  )
}
