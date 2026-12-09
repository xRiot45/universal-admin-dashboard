import type {
  PaginatedResult,
  PaginationParams,
  SortParams,
} from "@/lib/types/data"

import type { AuditLog, AuditLogFilters } from "../types/audit-log.types"

export interface AuditLogRepository {
  findAll(
    filters: AuditLogFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<AuditLog>>

  findById(id: string): Promise<AuditLog | null>
}
