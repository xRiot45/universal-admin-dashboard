import type {
  PaginatedResult,
  PaginationParams,
  SortParams,
} from "@/lib/types/data"
import { AppError } from "@/lib/types/errors"
import {
  applySort,
  matchesSearch,
  normalizePagination,
  paginate,
} from "@/lib/utils/query"

import type {
  AuditLog,
  AuditLogFilters,
  CreateAuditLogInput,
} from "@/features/audit-logs/types/audit-log.types"
import type { AuditLogRepository } from "@/features/audit-logs/repositories/audit-log.repository"
import type { MockDatabase } from "@/infrastructure/mock/store/mock-database"
import { nextId } from "@/infrastructure/mock/store/next-id"

const SORT_FIELDS = new Set(["action", "entityType", "createdAt"])
const DEFAULT_SORT: SortParams[] = [{ id: "createdAt", desc: true }]

export class MockAuditLogRepository implements AuditLogRepository {
  constructor(private readonly database: MockDatabase) {}

  async findAll(
    filters: AuditLogFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<AuditLog>> {
    const logs = this.database
      .getSnapshot()
      .auditLogs.filter(
        (log) =>
          matchesSearch(
            [log.summary, log.action, log.entityType],
            filters.search
          ) &&
          (!filters.actorId?.length || filters.actorId.includes(log.actorId)) &&
          (!filters.action?.length || filters.action.includes(log.action)) &&
          (!filters.entityType || log.entityType === filters.entityType) &&
          (!filters.from || log.createdAt >= filters.from) &&
          (!filters.to || log.createdAt <= filters.to)
      )

    return paginate(
      applySort(logs, sort, SORT_FIELDS, DEFAULT_SORT),
      normalizePagination(pagination)
    )
  }

  async findById(id: string): Promise<AuditLog | null> {
    return (
      this.database.getSnapshot().auditLogs.find((log) => log.id === id) ?? null
    )
  }

  async create(input: CreateAuditLogInput): Promise<AuditLog> {
    const now = this.database.clock.now().toISOString()
    let created: AuditLog | null = null

    this.database.mutate((draft) => {
      created = {
        ...input,
        id: nextId(draft, "auditLogs"),
        createdAt: now,
      }
      draft.auditLogs.unshift(created)
    })

    if (!created) {
      throw new AppError({
        code: "UNKNOWN",
        message: "The audit log could not be created.",
      })
    }

    return created
  }
}
