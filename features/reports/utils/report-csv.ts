import type { Report, ReportColumn } from "../types/report.types"

export function reportCsvColumns(
  columns: ReportColumn[]
): { key: string; label: string }[] {
  return columns.map((column) => ({ key: column.key, label: column.label }))
}

export function reportCsvRows(report: Report): Record<string, unknown>[] {
  return report.rows.map((row) => row.values)
}

export function reportCsvFilename(report: Report): string {
  return `report-${report.type}-${report.from}-${report.to}`
}
