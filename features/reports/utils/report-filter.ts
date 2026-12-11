import type { SortParams } from "@/lib/types/data"
import { matchesSearch } from "@/lib/utils/query"

import type { Report, ReportFilters } from "../types/report.types"

export const REPORT_SORT_FIELDS = new Set([
  "title",
  "type",
  "periodLabel",
  "status",
  "createdAt",
])

export const REPORT_DEFAULT_SORT: SortParams[] = [
  { id: "createdAt", desc: true },
]

export function filterReports(
  reports: Report[],
  filters: ReportFilters
): Report[] {
  return reports.filter(
    (report) =>
      matchesSearch(
        [report.title, report.description, report.type],
        filters.search
      ) &&
      (!filters.type || report.type === filters.type) &&
      (!filters.status || report.status === filters.status)
  )
}

export function sortReports(reports: Report[], sort: SortParams[]): Report[] {
  if (sort.length === 0) {
    return reports
  }

  return [...reports].sort((left, right) => {
    for (const entry of sort) {
      if (!REPORT_SORT_FIELDS.has(entry.id)) {
        continue
      }

      const leftValue = String(
        left[entry.id as keyof Report] ?? ""
      ).toLowerCase()
      const rightValue = String(
        right[entry.id as keyof Report] ?? ""
      ).toLowerCase()

      if (leftValue === rightValue) {
        continue
      }

      const result = leftValue < rightValue ? -1 : 1
      return entry.desc ? -result : result
    }

    return 0
  })
}
