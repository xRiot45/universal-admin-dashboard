export type ReportType =
  | "revenue"
  | "users"
  | "activity"
  | "billing"
  | "files"
  | "support"
  | "roles"
  | "audit"

export type ReportStatus = "ready" | "archived"

export type ReportFormat =
  "text" | "number" | "currency" | "percent" | "date" | "status"

export interface ReportColumn {
  key: string
  label: string
  format: ReportFormat
}

export interface ReportSummaryItem {
  label: string
  value: string | number
  format: Exclude<ReportFormat, "status" | "text">
}

export interface ReportRow {
  id: string
  values: Record<string, string | number>
}

export interface Report {
  id: string
  title: string
  description: string
  type: ReportType
  status: ReportStatus
  periodLabel: string
  from: string
  to: string
  createdAt: string
  createdBy: string
  summary: ReportSummaryItem[]
  columns: ReportColumn[]
  rows: ReportRow[]
}

export interface ReportFilters {
  search?: string
  type?: ReportType
  status?: ReportStatus
}
