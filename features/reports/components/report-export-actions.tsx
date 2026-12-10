"use client"

import { DownloadIcon, FileDownIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { usePermissions } from "@/features/auth"
import type { Report } from "@/features/reports/types/report.types"
import {
  reportCsvColumns,
  reportCsvFilename,
  reportCsvRows,
} from "@/features/reports/utils/report-csv"
import { downloadCsv, toCsv } from "@/lib/utils/csv"

export function ReportExportActions({ report }: { report: Report }) {
  const { can } = usePermissions()
  const canExport = can("reports.export")

  function handleCsv() {
    const content = toCsv(
      reportCsvColumns(report.columns),
      reportCsvRows(report)
    )
    downloadCsv(reportCsvFilename(report), content)
    toast.success(`${report.rows.length} rows exported to CSV.`)
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {canExport ? (
        <Button
          variant="outline"
          className="h-11 sm:h-[var(--control-height)]"
          onClick={handleCsv}
        >
          <DownloadIcon aria-hidden="true" />
          Export CSV
        </Button>
      ) : (
        <p className="text-xs text-muted-foreground">
          Your role can view reports but not export them.
        </p>
      )}
      <Button
        type="button"
        variant="outline"
        disabled
        title="PDF export arrives with a real backend."
        className="h-11 sm:h-[var(--control-height)]"
      >
        <FileDownIcon aria-hidden="true" />
        PDF (coming soon)
      </Button>
    </div>
  )
}
