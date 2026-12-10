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
import type { Role } from "@/features/roles"
import type { UserStatus } from "@/features/users"
import { USER_STATUS_OPTIONS } from "@/features/users/components/user-status-badge"

interface UserToolbarProps {
  search: string
  status?: UserStatus
  roleId?: string
  roles: Role[]
  total: number
  onSearchChange: (value: string) => void
  onStatusChange: (value?: UserStatus) => void
  onRoleChange: (value?: string) => void
  onClearFilters: () => void
}

export function UserToolbar({
  search,
  status,
  roleId,
  roles,
  total,
  onSearchChange,
  onStatusChange,
  onRoleChange,
  onClearFilters,
}: UserToolbarProps) {
  const hasFilters = Boolean(search || status || roleId)
  const selectedRole = roles.find((role) => role.id === roleId)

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
            placeholder="Search name or email"
            aria-label="Search users by name or email"
            className="h-11 pl-8 sm:h-[var(--control-height)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={status ?? "all"}
            onValueChange={(value) => {
              if (typeof value !== "string") {
                return
              }

              onStatusChange(
                value === "all" ? undefined : (value as UserStatus)
              )
            }}
          >
            <SelectTrigger
              aria-label="Filter by status"
              className="h-11 sm:h-[var(--control-height)]"
            >
              <span className="text-muted-foreground">Status</span>
              <span className="font-medium">
                {status
                  ? USER_STATUS_OPTIONS.find(
                      (option) => option.value === status
                    )?.label
                  : "All"}
              </span>
            </SelectTrigger>
            <SelectContent align="start">
              <SelectItem value="all">All statuses</SelectItem>
              {USER_STATUS_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={roleId ?? "all"}
            onValueChange={(value) => {
              if (typeof value === "string") {
                onRoleChange(value === "all" ? undefined : value)
              }
            }}
          >
            <SelectTrigger
              aria-label="Filter by role"
              className="h-11 max-w-48 sm:h-[var(--control-height)]"
            >
              <span className="truncate text-muted-foreground">Role</span>
              <span className="truncate font-medium">
                {selectedRole?.name ?? "All"}
              </span>
            </SelectTrigger>
            <SelectContent align="start">
              <SelectItem value="all">All roles</SelectItem>
              {roles.map((role) => (
                <SelectItem key={role.id} value={role.id}>
                  {role.name}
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
        {total} {total === 1 ? "user" : "users"}
        {hasFilters ? " matching the current filters" : " in this workspace"}
      </p>
    </div>
  )
}
