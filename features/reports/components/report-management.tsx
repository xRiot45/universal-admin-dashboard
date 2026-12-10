"use client"

import Link from "next/link"
import { FileSearchIcon, SearchIcon } from "lucide-react"

import { DataTable } from "@/components/data-table/data-table"
import { EmptyState } from "@/components/feedback/empty-state"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { createReportColumns } from "@/features/reports/components/report-table"
import { ReportToolbar } from "@/features/reports/components/report-toolbar"
import { useReports } from "@/features/reports/hooks/use-reports"
import type { Report } from "@/features/reports/types/report.types"

export function ReportManagement() {
  const reports = useReports()
  const hasFilters = Boolean(
    reports.query.search || reports.query.type || reports.query.status
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Deterministic report snapshots with CSV export. PDF export is an interface placeholder."
      />

      <DataTable
        ariaLabel="Workspace reports"
        columns={createReportColumns()}
        data={reports.data}
        rowCount={reports.total}
        pagination={reports.pagination}
        sorting={reports.query.sort.map((item) => ({
          id: item.id,
          desc: item.desc,
        }))}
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
        onPaginationChange={(pagination) =>
          reports.setPage(pagination.pageIndex + 1)
        }
        onSortingChange={reports.setSort}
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
