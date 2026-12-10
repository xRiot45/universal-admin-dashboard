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
  PERMISSION_GROUPS,
  PERMISSION_LABELS,
} from "@/features/roles/config/permission-groups"
import type { Permission } from "@/features/roles"

interface RoleToolbarProps {
  search: string
  permission?: Permission
  total: number
  onSearchChange: (value: string) => void
  onPermissionChange: (value?: Permission) => void
  onClearFilters: () => void
}

export function RoleToolbar({
  search,
  permission,
  total,
  onSearchChange,
  onPermissionChange,
  onClearFilters,
}: RoleToolbarProps) {
  const hasFilters = Boolean(search || permission)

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
            placeholder="Search name, key, or description"
            aria-label="Search roles by name, key, or description"
            className="h-11 pl-8 sm:h-[var(--control-height)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={permission ?? "all"}
            onValueChange={(value) => {
              if (typeof value === "string") {
                onPermissionChange(
                  value === "all" ? undefined : (value as Permission)
                )
              }
            }}
          >
            <SelectTrigger
              aria-label="Filter by permission"
              className="h-11 max-w-56 sm:h-[var(--control-height)]"
            >
              <span className="truncate text-muted-foreground">Permission</span>
              <span className="truncate font-medium">
                {permission ? PERMISSION_LABELS[permission] : "All"}
              </span>
            </SelectTrigger>
            <SelectContent align="start" className="max-h-80">
              <SelectItem value="all">All permissions</SelectItem>
              {PERMISSION_GROUPS.flatMap((group) =>
                group.permissions.map((item) => (
                  <SelectItem key={item} value={item}>
                    {group.label}: {PERMISSION_LABELS[item]}
                  </SelectItem>
                ))
              )}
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
        {total} {total === 1 ? "role" : "roles"}
        {hasFilters ? " matching the current filters" : " in this workspace"}
      </p>
    </div>
  )
}
