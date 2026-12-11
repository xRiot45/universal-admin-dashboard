export interface AuditLog {
  id: string
  actorId: string
  action: string
  entityType: string
  entityId: string
  summary: string
  metadata?: Record<string, unknown>
  ipAddress?: string
  createdAt: string
}

export interface AuditLogFilters {
  search?: string
  actorId?: string[]
  action?: string[]
  entityType?: string
  from?: string
  to?: string
}

export interface CreateAuditLogInput {
  actorId: string
  action: string
  entityType: string
  entityId: string
  summary: string
  metadata?: Record<string, unknown>
  ipAddress?: string
}
