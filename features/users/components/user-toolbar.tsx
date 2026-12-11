"use client"

import * as React from "react"
import { SearchIcon } from "lucide-react"

import { DataTableActiveFilters } from "@/components/data-table/data-table-active-filters"
import { DataTableFacetedFilter } from "@/components/data-table/data-table-faceted-filter"
import { Input } from "@/components/ui/input"
import type { Role } from "@/features/roles"
import type { UserStatus } from "@/features/users"
import { USER_STATUS_OPTIONS } from "@/features/users/components/user-status-badge"

interface UserToolbarProps {
  search: string
  statuses: UserStatus[]
  roleIds: string[]
  roles: Role[]
  total: number
  onSearchChange: (value: string) => void
  onStatusesChange: (value: UserStatus[]) => void
  onRoleIdsChange: (value: string[]) => void
  onClearFilters: () => void
  columnMenu?: React.ReactNode
  exportButton?: React.ReactNode
}

export function UserToolbar({
  search,
  statuses,
  roleIds,
  roles,
  total,
  onSearchChange,
  onStatusesChange,
  onRoleIdsChange,
  onClearFilters,
  columnMenu,
  exportButton,
}: UserToolbarProps) {
  const hasFilters = Boolean(search || statuses.length || roleIds.length)
  const roleById = new Map(roles.map((role) => [role.id, role]))
  const statusLabels = new Map(
    USER_STATUS_OPTIONS.map((option) => [option.value, option.label])
  )
  const chips = [
    ...statuses.map((status) => ({
      id: `status-${status}`,
      label: statusLabels.get(status) ?? status,
      onRemove: () =>
        onStatusesChange(statuses.filter((entry) => entry !== status)),
    })),
    ...roleIds.map((roleId) => ({
      id: `role-${roleId}`,
      label: roleById.get(roleId)?.name ?? roleId,
      onRemove: () =>
        onRoleIdsChange(roleIds.filter((entry) => entry !== roleId)),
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
              placeholder="Search name or email"
              aria-label="Search users by name or email"
              className="h-11 pl-8 sm:h-[var(--control-height)]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="grid w-full grid-cols-2 items-center gap-2 sm:contents">
              <DataTableFacetedFilter
                label="Status"
                options={USER_STATUS_OPTIONS}
                selected={statuses}
                onChange={onStatusesChange}
              />
              <DataTableFacetedFilter
                label="Role"
                options={roles.map((role) => ({
                  value: role.id,
                  label: role.name,
                }))}
                selected={roleIds}
                onChange={onRoleIdsChange}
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
          {total} {total === 1 ? "user" : "users"}
          {hasFilters ? " matching the current filters" : " in this workspace"}
        </p>
      </div>
      <DataTableActiveFilters chips={chips} onClearAll={onClearFilters} />
    </div>
  )
}
