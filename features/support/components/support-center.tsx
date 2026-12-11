"use client"

import * as React from "react"
import Link from "next/link"
import { HelpCircleIcon, PlusIcon, SearchIcon } from "lucide-react"

import { DataTable } from "@/components/data-table/data-table"
import { DataTableColumnMenu } from "@/components/data-table/data-table-column-menu"
import { DataTableExportButton } from "@/components/data-table/data-table-export-button"
import {
  getColumnId,
  useDataTableLayout,
} from "@/components/data-table/use-data-table-layout"
import { EmptyState } from "@/components/feedback/empty-state"
import { PageHeader } from "@/components/layout/page-header"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { usePermissions } from "@/features/auth"
import { SupportFaq } from "@/features/support/components/support-faq"
import { SupportFeedbackDialog } from "@/features/support/components/support-feedback-dialog"
import { SupportToolbar } from "@/features/support/components/support-toolbar"
import { createSupportTicketColumns } from "@/features/support/components/support-ticket-table"
import {
  TicketPriorityBadge,
  TicketStatusBadge,
} from "@/features/support/components/ticket-badges"
import { useSupportTickets } from "@/features/support/hooks/use-support-tickets"
import type { SupportTicketListRow } from "@/features/support/types/support.types"
import { formatRelativeTime } from "@/lib/utils/date"

export function SupportCenter() {
  const tickets = useSupportTickets()
  const { can } = usePermissions()
  const canCreate = can("support.create")
  const columns = React.useMemo(() => createSupportTicketColumns(), [])
  const layout = useDataTableLayout({
    tableId: "support",
    columns,
  })
  const visibleColumnIds = React.useMemo(
    () =>
      layout.visibleColumns
        .map((column) => getColumnId(column))
        .filter((id): id is string => Boolean(id)),
    [layout.visibleColumns]
  )
  const hasFilters = Boolean(
    tickets.query.search ||
    tickets.query.statuses.length ||
    tickets.query.priorities.length ||
    tickets.query.categories.length
  )

  return (
    <div className="space-y-8">
      <PageHeader
        title="Support"
        description="A shared workspace ticket queue. Everyone with support access sees the same tickets."
        actions={
          canCreate ? (
            <Link
              href="/support/new"
              className={buttonVariants({
                className: "h-11 sm:h-[var(--control-height)]",
              })}
            >
              <PlusIcon aria-hidden="true" />
              New ticket
            </Link>
          ) : undefined
        }
      />

      <DataTable
        ariaLabel="Workspace support tickets"
        columns={columns}
        data={tickets.data}
        rowCount={tickets.total}
        pagination={tickets.pagination}
        sorting={tickets.query.sort.map((item) => ({
          id: item.id,
          desc: item.desc,
        }))}
        isLoading={tickets.isLoading}
        error={tickets.error?.message}
        onRetry={tickets.refresh}
        getRowId={(row) => row.ticket.id}
        isFiltered={hasFilters}
        enableMultiSort
        columnVisibility={layout.columnVisibility}
        columnOrder={layout.columnOrder}
        columnSizing={layout.columnSizing}
        onColumnVisibilityChange={layout.setColumnVisibility}
        onColumnOrderChange={layout.setColumnOrder}
        onColumnSizingChange={layout.setColumnSizing}
        toolbar={
          <SupportToolbar
            search={tickets.query.search}
            statuses={tickets.query.statuses}
            priorities={tickets.query.priorities}
            categories={tickets.query.categories}
            total={tickets.total}
            onSearchChange={tickets.setSearch}
            onStatusesChange={tickets.setStatuses}
            onPrioritiesChange={tickets.setPriorities}
            onCategoriesChange={tickets.setCategories}
            onClearFilters={tickets.clearFilters}
            columnMenu={
              <DataTableColumnMenu
                columns={columns}
                layout={layout}
                onClearSorting={() => tickets.setSort([])}
                disabled={tickets.isLoading}
              />
            }
            exportButton={
              <DataTableExportButton
                filename="support-tickets"
                columns={columns}
                visibleColumnIds={visibleColumnIds}
                loadRows={tickets.loadAllRows}
                disabled={
                  tickets.total === 0 ||
                  tickets.isLoading ||
                  Boolean(tickets.error)
                }
              />
            }
          />
        }
        emptyState={
          <EmptyState
            icon={HelpCircleIcon}
            title="No support tickets"
            description={
              canCreate
                ? "Create the first ticket to start the support queue."
                : "There are no tickets in this workspace."
            }
            action={
              canCreate ? (
                <Link
                  href="/support/new"
                  className={buttonVariants({ variant: "default" })}
                >
                  New ticket
                </Link>
              ) : null
            }
            className="border-0 bg-transparent py-6"
          />
        }
        noResultsState={
          <EmptyState
            icon={SearchIcon}
            title="No tickets match"
            description="Try a different search, status, priority, or category."
            action={
              <Button variant="outline" onClick={tickets.clearFilters}>
                Clear filters
              </Button>
            }
            className="border-0 bg-transparent py-6"
          />
        }
        mobileRow={(row) => <SupportMobileRow row={row} />}
        onPaginationChange={(pagination) =>
          tickets.setPage(pagination.pageIndex + 1)
        }
        onSortingChange={tickets.setSort}
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <SupportFaq />
        <Card>
          <CardHeader>
            <CardTitle>Send feedback</CardTitle>
            <CardDescription>
              Feedback is stored as a ticket in the Feedback category.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs leading-5 text-muted-foreground">
              Tell the team what would make this workspace easier to use. The
              feedback form does not send email or notify anyone outside the
              demo.
            </p>
            {canCreate ? (
              <SupportFeedbackDialog />
            ) : (
              <p className="text-xs text-muted-foreground">
                Your role can view tickets but not submit feedback.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function SupportMobileRow({ row }: { row: SupportTicketListRow }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-start justify-between gap-3">
        <Link
          href={`/support/${row.ticket.id}`}
          className="min-w-0 truncate text-sm font-medium underline-offset-2 hover:underline"
        >
          {row.ticket.subject}
        </Link>
        <span className="shrink-0 text-[10px] text-muted-foreground">
          {formatRelativeTime(row.ticket.updatedAt)}
        </span>
      </div>
      <p className="text-xs text-muted-foreground">
        {row.requester.name} · {row.messageCount} messages ·{" "}
        {row.assignee?.name ?? "Unassigned"}
      </p>
      <div className="flex flex-wrap items-center gap-1.5">
        <TicketStatusBadge status={row.ticket.status} />
        <TicketPriorityBadge priority={row.ticket.priority} />
      </div>
    </div>
  )
}
