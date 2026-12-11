"use client"

import * as React from "react"
import Link from "next/link"
import { FileSearchIcon, SearchIcon } from "lucide-react"

import { DataTable } from "@/components/data-table/data-table"
import { DataTableColumnMenu } from "@/components/data-table/data-table-column-menu"
import { DataTableExportButton } from "@/components/data-table/data-table-export-button"
import {
  getColumnId,
  useDataTableLayout,
} from "@/components/data-table/use-data-table-layout"
import { EmptyState } from "@/components/feedback/empty-state"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { usePermissions } from "@/features/auth"
import { createReportColumns } from "@/features/reports/components/report-table"
import { ReportToolbar } from "@/features/reports/components/report-toolbar"
import { useReports } from "@/features/reports/hooks/use-reports"
import type { Report } from "@/features/reports/types/report.types"

export function ReportManagement() {
  const reports = useReports()
  const { can } = usePermissions()
  const columns = React.useMemo(() => createReportColumns(), [])
  const layout = useDataTableLayout({
    tableId: "reports",
    columns,
  })
  const visibleColumnIds = React.useMemo(
    () =>
      layout.visibleColumns
        .map((column) => getColumnId(column))
        .filter((id): id is string => Boolean(id)),
    [layout.visibleColumns]
  )
  const canExport = can("reports.export")
  const hasFilters = Boolean(
    reports.query.search || reports.query.type || reports.query.status
  )
  const loadExportRows = React.useCallback(
    async () => reports.exportRows,
    [reports.exportRows]
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Deterministic report snapshots with CSV export. PDF export is an interface placeholder."
      />

      <DataTable
        ariaLabel="Workspace reports"
        mode="client"
        columns={columns}
        data={reports.data}
        sorting={reports.sorting}
        initialSorting={[{ id: "createdAt", desc: true }]}
        enableMultiSort
        columnVisibility={layout.columnVisibility}
        columnOrder={layout.columnOrder}
        columnSizing={layout.columnSizing}
        onColumnVisibilityChange={layout.setColumnVisibility}
        onColumnOrderChange={layout.setColumnOrder}
        onColumnSizingChange={layout.setColumnSizing}
        isLoading={reports.isLoading}
        error={reports.error?.message}
        onRetry={reports.refresh}
        getRowId={(report) => report.id}
        isFiltered={hasFilters}
        toolbar={
          <ReportToolbar
            search={reports.query.search}
            type={reports.query.type}
            status={reports.query.status}
            total={reports.total}
            onSearchChange={reports.setSearch}
            onTypeChange={reports.setType}
            onStatusChange={reports.setStatus}
            onClearFilters={reports.clearFilters}
            columnMenu={
              <DataTableColumnMenu
                columns={columns}
                layout={layout}
                onClearSorting={reports.clearSorting}
                disabled={reports.isLoading}
              />
            }
            exportButton={
              canExport ? (
                <DataTableExportButton
                  filename="reports"
                  columns={columns}
                  visibleColumnIds={visibleColumnIds}
                  loadRows={loadExportRows}
                  disabled={
                    reports.total === 0 ||
                    reports.isLoading ||
                    Boolean(reports.error)
                  }
                />
              ) : null
            }
          />
        }
        emptyState={
          <EmptyState
            icon={FileSearchIcon}
            title="No reports available"
            description="Report fixtures have not been generated for this workspace."
            className="border-0 bg-transparent py-6"
          />
        }
        noResultsState={
          <EmptyState
            icon={SearchIcon}
            title="No reports match"
            description="Try a different search, type, or status."
            action={
              <Button variant="outline" onClick={reports.clearFilters}>
                Clear filters
              </Button>
            }
            className="border-0 bg-transparent py-6"
          />
        }
        mobileRow={(report) => <ReportMobileRow report={report} />}
        onSortingChange={reports.setSorting}
      />
    </div>
  )
}

function ReportMobileRow({ report }: { report: Report }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-start justify-between gap-3">
        <Link
          href={`/reports/${report.id}`}
          className="min-w-0 truncate text-sm font-medium underline-offset-2 hover:underline"
        >
          {report.title}
        </Link>
        <span className="shrink-0 text-[10px] text-muted-foreground">
          {report.periodLabel}
        </span>
      </div>
      <p className="line-clamp-2 text-xs text-muted-foreground">
        {report.description}
      </p>
      <p className="text-[10px] text-muted-foreground">
        {report.rows.length} rows · {report.type}
      </p>
    </div>
  )
}
