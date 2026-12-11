"use client"

import { SearchIcon, XIcon } from "lucide-react"

import { DataTableActiveFilters } from "@/components/data-table/data-table-active-filters"
import { DataTableFacetedFilter } from "@/components/data-table/data-table-faceted-filter"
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
  actions,
  entityType,
  actorIds,
  from,
  to,
  total,
  users,
  onSearchChange,
  onActionsChange,
  onEntityChange,
  onActorIdsChange,
  onFromChange,
  onToChange,
  onClearFilters,
}: {
  search: string
  actions: string[]
  entityType?: string
  actorIds: string[]
  from: string
  to: string
  total: number
  users: UserOption[]
  onSearchChange: (value: string) => void
  onActionsChange: (value: string[]) => void
  onEntityChange: (value?: string) => void
  onActorIdsChange: (value: string[]) => void
  onFromChange: (value: string) => void
  onToChange: (value: string) => void
  onClearFilters: () => void
}) {
  const hasFilters = Boolean(
    search || actions.length || entityType || actorIds.length || from || to
  )
  const userById = new Map(users.map((user) => [user.id, user]))
  const chips = [
    ...actions.map((action) => ({
      id: `action-${action}`,
      label: getAuditActionLabel(action),
      onRemove: () =>
        onActionsChange(actions.filter((entry) => entry !== action)),
    })),
    ...actorIds.map((actorId) => ({
      id: `actor-${actorId}`,
      label: userById.get(actorId)?.name ?? actorId,
      onRemove: () =>
        onActorIdsChange(actorIds.filter((entry) => entry !== actorId)),
    })),
    ...(entityType
      ? [
          {
            id: `entity-${entityType}`,
            label:
              AUDIT_ENTITY_OPTIONS.find((item) => item.value === entityType)
                ?.label ?? entityType,
            onRemove: () => onEntityChange(undefined),
          },
        ]
      : []),
    ...(from
      ? [
          {
            id: "from",
            label: `From ${from}`,
            onRemove: () => onFromChange(""),
          },
        ]
      : []),
    ...(to
      ? [
          {
            id: "to",
            label: `To ${to}`,
            onRemove: () => onToChange(""),
          },
        ]
      : []),
  ]

  return (
    <div className="border-b border-border/70">
      <div className="space-y-3 px-3 py-3 sm:px-4">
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
          <DataTableFacetedFilter
            label="Action"
            options={AUDIT_ACTIONS.map((item) => ({
              value: item.action,
              label: item.label,
            }))}
            selected={actions}
            onChange={onActionsChange}
          />

          <DataTableFacetedFilter
            label="Actor"
            options={users.map((user) => ({
              value: user.id,
              label: user.name,
            }))}
            selected={actorIds}
            onChange={onActorIdsChange}
          />

          <div className="col-span-2 grid grid-cols-2 items-end gap-2 sm:col-span-1 sm:contents">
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
          </div>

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
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {total} {total === 1 ? "audit entry" : "audit entries"}
          {hasFilters ? " matching the current filters" : " in the workspace"}
        </p>
      </div>
      <DataTableActiveFilters chips={chips} onClearAll={onClearFilters} />
    </div>
  )
}
