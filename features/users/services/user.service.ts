import type {
  PaginatedResult,
  PaginationParams,
  SortParams,
} from "@/lib/types/data"
import { AppError } from "@/lib/types/errors"
import type { MutationContext } from "@/lib/types/mutation"
import { parseWithSchema } from "@/lib/utils/validation"

import type { RoleRepository } from "@/features/roles/repositories/role.repository"
import type { NotificationRepository } from "@/features/notifications/repositories/notification.repository"
import type { AuditLogRepository } from "@/features/audit-logs/repositories/audit-log.repository"
import type {
  CreateUserInput,
  UpdateUserInput,
  User,
  UserFilters,
  UserStatus,
} from "../types/user.types"
import type { UserRepository } from "../repositories/user.repository"
import {
  createUserSchema,
  updateUserSchema,
  userStatusSchema,
} from "../schemas/user.schema"
import { isDemoUser } from "../utils/demo-users"

export class UserService {
  constructor(
    private readonly users: UserRepository,
    private readonly roles: RoleRepository,
    private readonly notifications: NotificationRepository,
    private readonly auditLogs: AuditLogRepository
  ) {}

  async list(
    filters: UserFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<User>> {
    return this.users.findAll(filters, pagination, sort)
  }

  async getById(id: string): Promise<User> {
    const user = await this.users.findById(id)

    if (!user) {
      throw new AppError({
        code: "NOT_FOUND",
        message: `User ${id} was not found.`,
      })
    }

    return user
  }

  async create(
    input: CreateUserInput,
    context?: MutationContext
  ): Promise<User> {
    const parsed = parseWithSchema(createUserSchema, input)
    await this.assertRoleExists(parsed.roleId)
    await this.assertEmailAvailable(parsed.email)

    const created = await this.users.create({
      ...parsed,
      email: parsed.email.toLowerCase(),
    })

    await this.recordUserSideEffects("created", created, context)

    return created
  }

  async update(
    id: string,
    input: UpdateUserInput,
    context?: MutationContext
  ): Promise<User> {
    return this.applyUpdate(id, input, context, "updated")
  }

  async setStatus(
    id: string,
    status: UserStatus,
    context?: MutationContext
  ): Promise<User> {
    const parsedStatus = parseWithSchema(userStatusSchema, status)

    return this.applyUpdate(
      id,
      { status: parsedStatus },
      context,
      "status_changed"
    )
  }

  async delete(id: string, context?: MutationContext): Promise<void> {
    const user = await this.getById(id)

    if (isDemoUser(id)) {
      throw new AppError({
        code: "CONFLICT",
        message:
          "Demo accounts are protected. This user cannot be deleted in the demo.",
        details: { userId: id, reason: "demo_account" },
      })
    }

    if (context?.actorId === id) {
      throw new AppError({
        code: "CONFLICT",
        message: "You cannot delete your own account.",
        details: { userId: id, reason: "self_delete" },
      })
    }

    const notifications = await this.notifications.findAll(
      { userId: id },
      { page: 1, pageSize: 1 }
    )

    if (notifications.total > 0) {
      throw new AppError({
        code: "CONFLICT",
        message: "This user still has notifications and cannot be deleted.",
        details: { userId: id, reason: "notifications" },
      })
    }

    const auditLogs = await this.auditLogs.findAll(
      { actorId: [id] },
      { page: 1, pageSize: 1 }
    )

    if (auditLogs.total > 0) {
      throw new AppError({
        code: "CONFLICT",
        message: "This user is referenced by audit logs and cannot be deleted.",
        details: { userId: id, reason: "audit_logs" },
      })
    }

    await this.users.delete(id)
    await this.recordUserSideEffects("deleted", user, context)
  }

  private async applyUpdate(
    id: string,
    input: UpdateUserInput,
    context: MutationContext | undefined,
    action: "updated" | "status_changed"
  ): Promise<User> {
    const parsed = parseWithSchema(updateUserSchema, input)
    const existing = await this.getById(id)

    if (parsed.roleId) {
      await this.assertRoleExists(parsed.roleId)
    }

    if (parsed.email && parsed.email.toLowerCase() !== existing.email) {
      await this.assertEmailAvailable(parsed.email, id)
    }

    const updated = await this.users.update(id, parsed)
    await this.recordUserSideEffects(action, updated, context)

    return updated
  }

  private async recordUserSideEffects(
    action: "created" | "updated" | "status_changed" | "deleted",
    user: User,
    context?: MutationContext
  ): Promise<void> {
    const actorId = context?.actorId

    if (!actorId) {
      return
    }

    const verb =
      action === "created"
        ? "created"
        : action === "status_changed"
          ? "status changed"
          : action === "updated"
            ? "updated"
            : "deleted"

    try {
      await this.auditLogs.create({
        actorId,
        action: `user.${action}`,
        entityType: "user",
        entityId: user.id,
        summary:
          action === "status_changed"
            ? `User ${user.name} is now ${user.status}.`
            : `User ${user.name} was ${verb}.`,
        metadata: {
          email: user.email,
          roleId: user.roleId,
          status: user.status,
        },
      })
    } catch {
      // Side effects are best-effort and must not fail the primary mutation.
    }

    try {
      await this.notifications.create({
        userId: actorId,
        category: "account",
        title: `User ${verb}`,
        message:
          action === "status_changed"
            ? `${user.name} is now ${user.status}.`
            : `${user.name} was ${verb}.`,
        href: action === "deleted" ? "/users" : `/users/${user.id}`,
      })
    } catch {
      // Side effects are best-effort and must not fail the primary mutation.
    }
  }

  private async assertRoleExists(roleId: string): Promise<void> {
    const role = await this.roles.findById(roleId)

    if (!role) {
      throw new AppError({
        code: "VALIDATION_ERROR",
        message: "The selected role does not exist.",
        details: { roleId },
      })
    }
  }

  private async assertEmailAvailable(
    email: string,
    excludeId?: string
  ): Promise<void> {
    const normalized = email.toLowerCase()
    const matches = await this.users.findAll(
      { search: normalized },
      { page: 1, pageSize: 100 }
    )

    const conflict = matches.data.some(
      (user) => user.email.toLowerCase() === normalized && user.id !== excludeId
    )

    if (conflict) {
      throw new AppError({
        code: "CONFLICT",
        message: "A user with this email already exists.",
        details: { email: normalized },
      })
    }
  }
}
