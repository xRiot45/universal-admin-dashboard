import type {
  PaginatedResult,
  PaginationParams,
  SortParams,
} from "@/lib/types/data"
import { AppError } from "@/lib/types/errors"

import type { Report, ReportFilters } from "../types/report.types"
import type { ReportRepository } from "../repositories/report.repository"

export class ReportService {
  constructor(private readonly reports: ReportRepository) {}

  async list(
    filters: ReportFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<Report>> {
    return this.reports.findAll(filters, pagination, sort)
  }

  async getById(id: string): Promise<Report> {
    const report = await this.reports.findById(id)

    if (!report) {
      throw new AppError({
        code: "NOT_FOUND",
        message: `Report ${id} was not found.`,
      })
    }

    return report
  }
}
