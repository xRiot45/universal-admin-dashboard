import type {
  PaginatedResult,
  PaginationParams,
  SortParams,
} from "@/lib/types/data"
import {
  applySort,
  matchesSearch,
  normalizePagination,
  paginate,
} from "@/lib/utils/query"

import type {
  Report,
  ReportFilters,
} from "@/features/reports/types/report.types"
import type { ReportRepository } from "@/features/reports/repositories/report.repository"
import { createReportsFixture } from "@/infrastructure/mock/datasets/reports.mock"

const SORT_FIELDS = new Set(["title", "type", "periodLabel", "createdAt"])
const DEFAULT_SORT: SortParams[] = [{ id: "createdAt", desc: true }]

export class MockReportRepository implements ReportRepository {
  async findAll(
    filters: ReportFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<Report>> {
    const reports = createReportsFixture().filter(
      (report) =>
        matchesSearch(
          [report.title, report.description, report.type],
          filters.search
        ) &&
        (!filters.type || report.type === filters.type) &&
        (!filters.status || report.status === filters.status)
    )

    return paginate(
      applySort(reports, sort, SORT_FIELDS, DEFAULT_SORT),
      normalizePagination(pagination)
    )
  }

  async findById(id: string): Promise<Report | null> {
    return createReportsFixture().find((report) => report.id === id) ?? null
  }
}
