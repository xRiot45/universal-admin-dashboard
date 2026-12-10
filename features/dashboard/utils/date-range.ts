import type {
  DashboardPeriod,
  DashboardRange,
} from "@/features/dashboard/types/dashboard.types"

const DAY_MS = 24 * 60 * 60 * 1000

export function toDateOnly(value: string | Date): string {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value
  }

  const date = typeof value === "string" ? new Date(value) : value

  return date.toISOString().slice(0, 10)
}

function parseDateOnly(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`)
}

function addDays(value: string, days: number): string {
  return new Date(parseDateOnly(value).getTime() + days * DAY_MS)
    .toISOString()
    .slice(0, 10)
}

export function getRangeLabel(range: DashboardRange): string {
  return `Last ${range} days`
}

export function getDashboardPeriod(
  asOf: string | Date,
  range: DashboardRange
): DashboardPeriod {
  const to = toDateOnly(asOf)
  const from = addDays(to, -(range - 1))
  const previousTo = addDays(from, -1)
  const previousFrom = addDays(previousTo, -(range - 1))

  return {
    range,
    rangeLabel: getRangeLabel(range),
    from,
    to,
    previousFrom,
    previousTo,
  }
}

export function isDateInRange(
  value: string,
  from: string,
  to: string
): boolean {
  const date = toDateOnly(value)
  return date >= from && date <= to
}
