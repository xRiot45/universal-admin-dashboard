import type {
  PaginatedResult,
  PaginationParams,
  SortParams,
} from "@/lib/types/data"
import { AppError } from "@/lib/types/errors"

import type {
  AuditLog,
  AuditLogFilters,
  CreateAuditLogInput,
} from "../types/audit-log.types"
import type { AuditLogRepository } from "../repositories/audit-log.repository"

export class AuditLogService {
  constructor(private readonly auditLogs: AuditLogRepository) {}

  async record(input: CreateAuditLogInput): Promise<AuditLog> {
    return this.auditLogs.create(input)
  }

  async list(
    filters: AuditLogFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<AuditLog>> {
    return this.auditLogs.findAll(filters, pagination, sort)
  }

  async getById(id: string): Promise<AuditLog> {
    const log = await this.auditLogs.findById(id)

    if (!log) {
      throw new AppError({
        code: "NOT_FOUND",
        message: `Audit log ${id} was not found.`,
      })
    }

    return log
  }
}
