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
  AUDIT_ACTIONS,
  AUDIT_ENTITY_OPTIONS,
  getAuditActionLabel,
} from "@/features/audit-logs/config/audit-actions"
import type { UserOption } from "@/features/users/hooks/use-user-options"

export function AuditLogToolbar({
  search,
  action,
  entityType,
  actorId,
  from,
  to,
  total,
  users,
  onSearchChange,
  onActionChange,
  onEntityChange,
  onActorChange,
  onFromChange,
  onToChange,
  onClearFilters,
}: {
  search: string
  action?: string
  entityType?: string
  actorId?: string
  from: string
  to: string
  total: number
  users: UserOption[]
  onSearchChange: (value: string) => void
  onActionChange: (value?: string) => void
  onEntityChange: (value?: string) => void
  onActorChange: (value?: string) => void
  onFromChange: (value: string) => void
  onToChange: (value: string) => void
  onClearFilters: () => void
}) {
  const hasFilters = Boolean(
    search || action || entityType || actorId || from || to
  )
  const selectedActor = users.find((user) => user.id === actorId)

  return (
    <div className="space-y-3 border-b border-border/70 px-3 py-3 sm:px-4">
      <div className="space-y-2">
        <div className="relative w-full max-w-sm">
          <SearchIcon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search audit summary"
            aria-label="Search audit logs"
            className="h-11 pl-8"
          />
        </div>

        <div className="grid grid-cols-2 items-end gap-2 sm:grid-cols-3 xl:grid-cols-6">
          <Select
            value={action ?? "all"}
            onValueChange={(value) => {
              if (typeof value === "string") {
                onActionChange(value === "all" ? undefined : value)
              }
            }}
          >
            <SelectTrigger
              aria-label="Filter by action"
              className="h-11 w-full"
            >
              <span className="truncate text-muted-foreground">Action</span>
              <span className="truncate font-medium">
                {action ? getAuditActionLabel(action) : "All"}
              </span>
            </SelectTrigger>
            <SelectContent align="start" className="max-h-80">
              <SelectItem value="all">All actions</SelectItem>
              {AUDIT_ACTIONS.map((item) => (
                <SelectItem key={item.action} value={item.action}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={entityType ?? "all"}
            onValueChange={(value) => {
              if (typeof value === "string") {
                onEntityChange(value === "all" ? undefined : value)
              }
            }}
          >
            <SelectTrigger
              aria-label="Filter by entity"
              className="h-11 w-full"
            >
              <span className="truncate text-muted-foreground">Entity</span>
              <span className="truncate font-medium">
                {entityType
                  ? AUDIT_ENTITY_OPTIONS.find(
                      (item) => item.value === entityType
                    )?.label
                  : "All"}
              </span>
            </SelectTrigger>
            <SelectContent align="start">
              <SelectItem value="all">All entities</SelectItem>
              {AUDIT_ENTITY_OPTIONS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={actorId ?? "all"}
            onValueChange={(value) => {
              if (typeof value === "string") {
                onActorChange(value === "all" ? undefined : value)
              }
            }}
          >
            <SelectTrigger aria-label="Filter by actor" className="h-11 w-full">
              <span className="truncate text-muted-foreground">Actor</span>
              <span className="truncate font-medium">
                {selectedActor?.name ?? "All"}
              </span>
            </SelectTrigger>
            <SelectContent align="start" className="max-h-80">
              <SelectItem value="all">All actors</SelectItem>
              {users.map((user) => (
                <SelectItem key={user.id} value={user.id}>
                  {user.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="grid gap-1">
            <label
              htmlFor="audit-from"
              className="text-[10px] text-muted-foreground"
            >
              From
            </label>
            <Input
              id="audit-from"
              type="date"
              value={from}
              onChange={(event) => onFromChange(event.target.value)}
              className="h-11"
            />
          </div>

          <div className="grid gap-1">
            <label
              htmlFor="audit-to"
              className="text-[10px] text-muted-foreground"
            >
              To
            </label>
            <Input
              id="audit-to"
              type="date"
              value={to}
              onChange={(event) => onToChange(event.target.value)}
              className="h-11"
            />
          </div>

          {hasFilters ? (
            <Button
              variant="ghost"
              className="h-11 self-end px-2 text-muted-foreground"
              onClick={onClearFilters}
            >
              <XIcon aria-hidden="true" />
              Clear filters
            </Button>
          ) : null}
        </div>
      </div>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {total} {total === 1 ? "audit entry" : "audit entries"}
        {hasFilters ? " matching the current filters" : " in the workspace"}
      </p>
    </div>
  )
}
