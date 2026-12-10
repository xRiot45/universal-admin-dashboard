import type {
  DashboardMetricFormat,
  DashboardRecordColumn,
  DashboardRecordRow,
} from "@/features/dashboard/types/dashboard.types"

const CURRENCY = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
})

const NUMBER = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
})

const DATE_SHORT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
})

const DATE_LONG = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
})

const DATE_TIME = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "UTC",
})

export function formatMetricValue(
  value: number,
  format: DashboardMetricFormat
): string {
  if (format === "currency") {
    return CURRENCY.format(value)
  }

  if (format === "percent") {
    return `${value.toFixed(1)}%`
  }

  return NUMBER.format(value)
}

export function formatCompactNumber(value: number): string {
  return NUMBER.format(value)
}

export function formatDateShort(value: string): string {
  return DATE_SHORT.format(new Date(`${value}T00:00:00.000Z`))
}

export function formatDateLong(value: string): string {
  return DATE_LONG.format(new Date(`${value}T00:00:00.000Z`))
}

export function formatDateTime(value: string): string {
  return DATE_TIME.format(new Date(value))
}

export function formatPeriodLabel(from: string, to: string): string {
  return `${formatDateLong(from)} to ${formatDateLong(to)}`
}

export function formatChange(
  value: number | null,
  comparisonLabel: string
): string {
  if (value === null) {
    return `No prior data for ${comparisonLabel.replace(/^vs /, "")}`
  }

  const sign = value > 0 ? "+" : ""
  return `${sign}${value.toFixed(1)}% ${comparisonLabel}`
}

export function formatRecordValue(
  value: string | number | undefined,
  format: DashboardRecordColumn["format"]
): string {
  if (value === undefined || value === null) {
    return "Not set"
  }

  if (format === "currency" && typeof value === "number") {
    return CURRENCY.format(value)
  }

  if (format === "date" && typeof value === "string") {
    return formatDateShort(value)
  }

  if (format === "number" && typeof value === "number") {
    return NUMBER.format(value)
  }

  return String(value)
}

export function getRecordValue(
  row: DashboardRecordRow,
  column: DashboardRecordColumn
): string {
  return formatRecordValue(row.values[column.key], column.format)
}
