import type {
  PaginatedResult,
  PaginationParams,
  SortParams,
} from "@/lib/types/data"
import { AppError } from "@/lib/types/errors"
import type { MutationContext } from "@/lib/types/mutation"
import { parseWithSchema } from "@/lib/utils/validation"

import type { NotificationRepository } from "@/features/notifications/repositories/notification.repository"
import type { AuditLogRepository } from "@/features/audit-logs/repositories/audit-log.repository"
import type { UserRepository } from "@/features/users/repositories/user.repository"
import type {
  CreateCustomRoleInput,
  CreateRoleInput,
  Role,
  RoleFilters,
  RoleKey,
  RoleListRow,
  UpdateRoleInput,
} from "../types/role.types"
import type { RoleRepository } from "../repositories/role.repository"
import {
  createCustomRoleSchema,
  createRoleSchema,
  updateRoleSchema,
} from "../schemas/role.schema"
import { ensureUniqueRoleKey, generateCustomRoleKey } from "../utils/role-key"

const ALL_ROLE_PAGE = { page: 1, pageSize: 100 }

export class RoleService {
  constructor(
    private readonly roles: RoleRepository,
    private readonly users: UserRepository,
    private readonly notifications?: NotificationRepository,
    private readonly auditLogs?: AuditLogRepository
  ) {}

  async list(
    filters: RoleFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<Role>> {
    return this.roles.findAll(filters, pagination, sort)
  }

  async listWithCounts(
    filters: RoleFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<RoleListRow>> {
    const result = await this.roles.findAll(filters, pagination, sort)
    const rows = await Promise.all(
      result.data.map(async (role) => {
        const users = await this.users.findAll(
          { roleId: [role.id] },
          { page: 1, pageSize: 1 }
        )

        return { role, userCount: users.total }
      })
    )

    return { ...result, data: rows }
  }

  async getById(id: string): Promise<Role> {
    const role = await this.roles.findById(id)

    if (!role) {
      throw new AppError({
        code: "NOT_FOUND",
        message: `Role ${id} was not found.`,
      })
    }

    return role
  }

  async getUserCount(roleId: string): Promise<number> {
    const users = await this.users.findAll(
      { roleId: [roleId] },
      { page: 1, pageSize: 1 }
    )

    return users.total
  }

  async create(input: CreateRoleInput): Promise<Role> {
    const parsed = parseWithSchema(createRoleSchema, input)
    await this.assertNameAvailable(parsed.name)
    await this.assertKeyAvailable(parsed.key)

    return this.roles.create(parsed)
  }

  async createCustomRole(
    input: CreateCustomRoleInput,
    context?: MutationContext
  ): Promise<Role> {
    const parsed = parseWithSchema(createCustomRoleSchema, input)
    await this.assertNameAvailable(parsed.name)

    const existingKeys = await this.listAllKeys()
    const key = ensureUniqueRoleKey(
      generateCustomRoleKey(parsed.name),
      existingKeys
    )
    const created = await this.roles.create({ ...parsed, key })

    await this.recordRoleSideEffects("created", created, context)

    return created
  }

  async update(
    id: string,
    input: UpdateRoleInput,
    context?: MutationContext
  ): Promise<Role> {
    const parsed = parseWithSchema(updateRoleSchema, input)
    const existing = await this.getById(id)

    if (existing.key === "super_admin") {
      throw new AppError({
        code: "CONFLICT",
        message: "The Super Admin role is immutable.",
        details: { roleId: id },
      })
    }

    if (parsed.name) {
      await this.assertNameAvailable(parsed.name, id)
    }

    const updated = await this.roles.update(id, parsed)
    await this.recordRoleSideEffects("updated", updated, context)

    return updated
  }

  async delete(id: string, context?: MutationContext): Promise<void> {
    const existing = await this.getById(id)

    if (existing.key === "super_admin") {
      throw new AppError({
        code: "CONFLICT",
        message: "The Super Admin role cannot be deleted.",
        details: { roleId: id },
      })
    }

    if (!existing.key.startsWith("custom_")) {
      throw new AppError({
        code: "CONFLICT",
        message: "Built-in roles cannot be deleted.",
        details: { roleId: id, key: existing.key },
      })
    }

    const users = await this.users.findAll(
      { roleId: [id] },
      { page: 1, pageSize: 1 }
    )

    if (users.total > 0) {
      throw new AppError({
        code: "CONFLICT",
        message: "This role is still assigned to users and cannot be deleted.",
        details: { roleId: id },
      })
    }

    await this.roles.delete(id)
    await this.recordRoleSideEffects("deleted", existing, context)
  }

  private async recordRoleSideEffects(
    action: "created" | "updated" | "deleted",
    role: Role,
    context?: MutationContext
  ): Promise<void> {
    const actorId = context?.actorId

    if (!actorId) {
      return
    }

    const label = {
      created: "created",
      updated: "updated",
      deleted: "deleted",
    }[action]

    try {
      await this.auditLogs?.create({
        actorId,
        action: `role.${action}`,
        entityType: "role",
        entityId: role.id,
        summary: `Role ${role.name} was ${label}.`,
        metadata: { key: role.key },
      })
    } catch {
      // Side effects are best-effort and must not fail the primary mutation.
    }

    try {
      await this.notifications?.create({
        userId: actorId,
        category: "system",
        title: `Role ${label}`,
        message: `${role.name} was ${label}.`,
        href: action === "deleted" ? "/roles" : `/roles/${role.id}`,
      })
    } catch {
      // Side effects are best-effort and must not fail the primary mutation.
    }
  }

  private async listAllKeys(): Promise<string[]> {
    const result = await this.roles.findAll({}, ALL_ROLE_PAGE)

    return result.data.map((role) => role.key)
  }

  private async assertNameAvailable(
    name: string,
    excludeId?: string
  ): Promise<void> {
    const normalized = name.toLowerCase()
    const matches = await this.roles.findAll(
      { search: normalized },
      ALL_ROLE_PAGE
    )

    const conflict = matches.data.some(
      (role) => role.name.toLowerCase() === normalized && role.id !== excludeId
    )

    if (conflict) {
      throw new AppError({
        code: "CONFLICT",
        message: "A role with this name already exists.",
        details: { name },
      })
    }
  }

  private async assertKeyAvailable(
    key: RoleKey,
    excludeId?: string
  ): Promise<void> {
    const matches = await this.roles.findAll({}, ALL_ROLE_PAGE)

    const conflict = matches.data.some(
      (role) => role.key === key && role.id !== excludeId
    )

    if (conflict) {
      throw new AppError({
        code: "CONFLICT",
        message: "A role with this key already exists.",
        details: { key },
      })
    }
  }
}
