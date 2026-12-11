"use client"

import Link from "next/link"
import { createColumnHelper } from "@tanstack/react-table"
import { EyeIcon } from "lucide-react"

import type {
  DataTableColumn,
  DataTableFeatures,
} from "@/components/data-table/data-table"
import { Badge } from "@/components/ui/badge"
import type {
  Report,
  ReportStatus,
  ReportType,
} from "@/features/reports/types/report.types"
import {
  REPORT_STATUS_LABELS,
  REPORT_TYPE_LABELS,
} from "@/features/reports/utils/report-format"
import { formatDate } from "@/lib/utils/date"

const helper = createColumnHelper<DataTableFeatures, Report>()

export function createReportColumns(): DataTableColumn<Report>[] {
  return [
    helper.accessor("title", {
      header: "Report",
      size: 260,
      sortFn: "text",
      meta: {
        exportLabel: "Report",
        exportValue: (report) => report.title,
      },
      cell: ({ row }) => (
        <div className="min-w-0">
          <Link
            href={`/reports/${row.original.id}`}
            className="block max-w-64 truncate text-sm font-medium underline-offset-2 hover:underline focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {row.original.title}
          </Link>
          <p className="mt-0.5 max-w-72 truncate text-[11px] text-muted-foreground">
            {row.original.description}
          </p>
        </div>
      ),
    }),
    helper.accessor("type", {
      header: "Type",
      size: 120,
      sortFn: "text",
      meta: {
        exportLabel: "Type",
        exportValue: (report) => REPORT_TYPE_LABELS[report.type],
      },
      cell: ({ getValue }) => (
        <Badge
          variant="outline"
          className="h-5.5 rounded-md px-1.5 text-[10px] font-normal"
        >
          {REPORT_TYPE_LABELS[getValue() as ReportType]}
        </Badge>
      ),
    }),
    helper.accessor("periodLabel", {
      header: "Period",
      size: 150,
      sortFn: "text",
      meta: {
        exportLabel: "Period",
        exportValue: (report) => report.periodLabel,
      },
      cell: ({ getValue }) => (
        <span className="text-xs text-muted-foreground">{getValue()}</span>
      ),
    }),
    helper.accessor((row) => row.rows.length, {
      id: "rows",
      header: "Rows",
      size: 80,
      enableSorting: false,
      meta: {
        align: "right",
        exportLabel: "Rows",
        exportValue: (report) => report.rows.length,
      },
      cell: ({ getValue }) => (
        <span className="text-xs tabular-nums">{getValue()}</span>
      ),
    }),
    helper.accessor("status", {
      header: "Status",
      size: 110,
      sortFn: "text",
      meta: {
        exportLabel: "Status",
        exportValue: (report) => REPORT_STATUS_LABELS[report.status],
      },
      cell: ({ getValue }) => (
        <Badge
          variant={getValue() === "ready" ? "success" : "outline"}
          className="h-5.5 rounded-md px-1.5 text-[10px] font-normal"
        >
          {REPORT_STATUS_LABELS[getValue() as ReportStatus]}
        </Badge>
      ),
    }),
    helper.accessor("createdAt", {
      header: "Created",
      size: 130,
      sortFn: "text",
      meta: {
        exportLabel: "Created",
        exportValue: (report) => formatDate(report.createdAt),
      },
      cell: ({ getValue }) => (
        <span className="text-xs whitespace-nowrap text-muted-foreground">
          {formatDate(getValue())}
        </span>
      ),
    }),
    helper.display({
      id: "actions",
      header: "Actions",
      size: 90,
      enableSorting: false,
      enableHiding: false,
      meta: { align: "right" },
      cell: ({ row }) => (
        <div className="flex justify-end">
          <Link
            href={`/reports/${row.original.id}`}
            aria-label={`View ${row.original.title}`}
            className="grid size-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <EyeIcon aria-hidden="true" className="size-4" />
          </Link>
        </div>
      ),
    }),
  ]
}
