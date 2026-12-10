"use client"

import Link from "next/link"
import { ArrowLeftIcon } from "lucide-react"

import { ErrorState } from "@/components/feedback/error-state"
import { PageHeader } from "@/components/layout/page-header"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useUserOptions } from "@/features/users/hooks/use-user-options"
import { ReportExportActions } from "@/features/reports/components/report-export-actions"
import { ReportSummary } from "@/features/reports/components/report-summary"
import { useReport } from "@/features/reports/hooks/use-report"
import {
  formatReportValue,
  REPORT_STATUS_LABELS,
  REPORT_TYPE_LABELS,
} from "@/features/reports/utils/report-format"
import { formatDate } from "@/lib/utils/date"

export function ReportDetailPage({ id }: { id: string }) {
  const { report, isLoading, error } = useReport(id)
  const { userById } = useUserOptions()

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96 max-w-full" />
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    )
  }

  if (error || !report) {
    return (
      <ErrorState
        title="Report not found"
        description={
          error?.message ??
          "This report snapshot may have been removed or the link is incorrect."
        }
        headingLevel="h1"
      />
    )
  }

  const creator = userById.get(report.createdBy)

  return (
    <div className="space-y-6">
      <PageHeader
        title={report.title}
        description={report.description}
        actions={
          <Link
            href="/reports"
            className={buttonVariants({
              variant: "ghost",
              className: "h-11 sm:h-[var(--control-height)]",
            })}
          >
            <ArrowLeftIcon aria-hidden="true" />
            Back to reports
          </Link>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <Badge
          variant="outline"
          className="h-5.5 rounded-md px-1.5 text-[10px] font-normal"
        >
          {REPORT_TYPE_LABELS[report.type]}
        </Badge>
        <Badge
          variant={report.status === "ready" ? "success" : "outline"}
          className="h-5.5 rounded-md px-1.5 text-[10px] font-normal"
        >
          {REPORT_STATUS_LABELS[report.status]}
        </Badge>
        <span className="text-xs text-muted-foreground">
          {report.periodLabel} · {report.from} to {report.to}
        </span>
      </div>

      <ReportSummary items={report.summary} />

      <div className="flex flex-col gap-3 rounded-xl border border-border/70 bg-card px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-muted-foreground">
          Created {formatDate(report.createdAt)} by{" "}
          <span className="font-medium text-foreground">
            {creator?.name ?? report.createdBy}
          </span>
        </div>
        <ReportExportActions report={report} />
      </div>

      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Report rows</CardTitle>
          <CardDescription>
            {report.rows.length} deterministic rows. CSV includes every row, not
            only the visible page.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <div className="hidden md:block">
            <Table aria-label={`${report.title} rows`}>
              <TableHeader>
                <TableRow>
                  {report.columns.map((column) => (
                    <TableHead
                      key={column.key}
                      className={
                        ["number", "currency", "percent"].includes(
                          column.format
                        )
                          ? "text-right"
                          : ""
                      }
                    >
                      {column.label}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {report.rows.map((row) => (
                  <TableRow key={row.id}>
                    {report.columns.map((column) => (
                      <TableCell
                        key={column.key}
                        className={
                          ["number", "currency", "percent"].includes(
                            column.format
                          )
                            ? "text-right tabular-nums"
                            : ""
                        }
                      >
                        {formatReportValue(
                          row.values[column.key] ?? "",
                          column.format
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <ul className="divide-y divide-border/60 md:hidden">
            {report.rows.map((row) => (
              <li key={row.id} className="space-y-1.5 px-4 py-3">
                {report.columns.map((column) => (
                  <div
                    key={column.key}
                    className="flex items-start justify-between gap-4 text-xs"
                  >
                    <span className="text-muted-foreground">
                      {column.label}
                    </span>
                    <span className="text-right font-medium">
                      {formatReportValue(
                        row.values[column.key] ?? "",
                        column.format
                      )}
                    </span>
                  </div>
                ))}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
