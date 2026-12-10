import type { Report, ReportFormat } from "../types/report.types"

const CURRENCY = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})

const NUMBER = new Intl.NumberFormat("en-US")

const DATE = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
})

export function formatReportValue(
  value: string | number,
  format: ReportFormat
): string {
  if (format === "currency" && typeof value === "number") {
    return CURRENCY.format(value)
  }

  if (format === "percent" && typeof value === "number") {
    return `${value.toFixed(1)}%`
  }

  if (format === "date" && typeof value === "string") {
    return DATE.format(new Date(`${value}T00:00:00.000Z`))
  }

  if (format === "number" && typeof value === "number") {
    return NUMBER.format(value)
  }

  return String(value)
}

export const REPORT_TYPE_LABELS: Record<Report["type"], string> = {
  revenue: "Revenue",
  users: "Users",
  activity: "Activity",
  billing: "Billing",
  files: "Files",
  support: "Support",
  roles: "Roles",
  audit: "Audit",
}

export const REPORT_STATUS_LABELS = {
  ready: "Ready",
  archived: "Archived",
} as const

export function reportRowId(reportId: string, rowIndex: number): string {
  return `${reportId}-row-${rowIndex + 1}`
}
