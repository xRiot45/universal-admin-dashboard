"use client"

import * as React from "react"
import { ScrollTextIcon, SearchIcon } from "lucide-react"

import { DataTable } from "@/components/data-table/data-table"
import { EmptyState } from "@/components/feedback/empty-state"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { AuditLogDetailSheet } from "@/features/audit-logs/components/audit-log-detail-sheet"
import { AuditLogToolbar } from "@/features/audit-logs/components/audit-log-toolbar"
import { createAuditLogColumns } from "@/features/audit-logs/components/audit-log-table"
import { useAuditLogs } from "@/features/audit-logs/hooks/use-audit-logs"
import type { AuditLog } from "@/features/audit-logs/types/audit-log.types"
import { useUserOptions } from "@/features/users/hooks/use-user-options"
import { formatDateTime } from "@/lib/utils/date"

export function AuditLogManagement() {
  const audit = useAuditLogs()
  const { users, userById } = useUserOptions()
  const [selected, setSelected] = React.useState<AuditLog | null>(null)
  const hasFilters = Boolean(
    audit.query.search ||
    audit.query.actions.length ||
    audit.query.entityType ||
    audit.query.actorIds.length ||
    audit.query.from ||
    audit.query.to
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Logs"
        description="Every workspace change is recorded with an actor, entity, and deterministic mock IP."
      />

      <DataTable
        ariaLabel="Workspace audit logs"
        columns={createAuditLogColumns(userById, setSelected)}
        data={audit.data}
        rowCount={audit.total}
        pagination={audit.pagination}
        sorting={audit.query.sort.map((item) => ({
          id: item.id,
          desc: item.desc,
        }))}
        isLoading={audit.isLoading}
        error={audit.error?.message}
        onRetry={audit.refresh}
        getRowId={(log) => log.id}
        isFiltered={hasFilters}
        toolbar={
          <AuditLogToolbar
            search={audit.query.search}
            actions={audit.query.actions}
            entityType={audit.query.entityType}
            actorIds={audit.query.actorIds}
            from={audit.query.from}
            to={audit.query.to}
            total={audit.total}
            users={users}
            onSearchChange={audit.setSearch}
            onActionsChange={audit.setActions}
            onEntityChange={audit.setEntityType}
            onActorIdsChange={audit.setActorIds}
            onFromChange={audit.setFrom}
            onToChange={audit.setTo}
            onClearFilters={audit.clearFilters}
          />
        }
        emptyState={
          <EmptyState
            icon={ScrollTextIcon}
            title="No audit entries"
            description="Workspace changes will appear here as they happen."
            className="border-0 bg-transparent py-6"
          />
        }
        noResultsState={
          <EmptyState
            icon={SearchIcon}
            title="No audit entries match"
            description="Try a different action, actor, entity, or date range."
            action={
              <Button variant="outline" onClick={audit.clearFilters}>
                Clear filters
              </Button>
            }
            className="border-0 bg-transparent py-6"
          />
        }
        mobileRow={(log) => (
          <div className="space-y-1.5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{log.summary}</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">
                  {userById.get(log.actorId)?.name ?? log.actorId} ·{" "}
                  {formatDateTime(log.createdAt)}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`View audit log ${log.id}`}
                className="tap-target size-11 shrink-0"
                onClick={() => setSelected(log)}
              >
                View
              </Button>
            </div>
            <p className="font-mono text-[10px] text-muted-foreground">
              {log.action} · {log.entityType}:{log.entityId}
            </p>
          </div>
        )}
        onPaginationChange={(pagination) =>
          audit.setPage(pagination.pageIndex + 1)
        }
        onSortingChange={audit.setSort}
      />

      <AuditLogDetailSheet
        log={selected}
        actor={selected ? userById.get(selected.actorId) : undefined}
        onOpenChange={(open) => {
          if (!open) {
            setSelected(null)
          }
        }}
      />
    </div>
  )
}
