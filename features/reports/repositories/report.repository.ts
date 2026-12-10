import type {
  PaginatedResult,
  PaginationParams,
  SortParams,
} from "@/lib/types/data"

import type { Report, ReportFilters } from "../types/report.types"

export interface ReportRepository {
  findAll(
    filters: ReportFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<Report>>
  findById(id: string): Promise<Report | null>
}
