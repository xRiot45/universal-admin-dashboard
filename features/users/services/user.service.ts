import type {
  PaginatedResult,
  PaginationParams,
  SortParams,
} from "@/lib/types/data"
import { AppError } from "@/lib/types/errors"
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

  async create(input: CreateUserInput): Promise<User> {
    const parsed = parseWithSchema(createUserSchema, input)
    await this.assertRoleExists(parsed.roleId)
    await this.assertEmailAvailable(parsed.email)

    return this.users.create({
      ...parsed,
      email: parsed.email.toLowerCase(),
    })
  }

  async update(id: string, input: UpdateUserInput): Promise<User> {
    const parsed = parseWithSchema(updateUserSchema, input)
    const existing = await this.getById(id)

    if (parsed.roleId) {
      await this.assertRoleExists(parsed.roleId)
    }

    if (parsed.email && parsed.email.toLowerCase() !== existing.email) {
      await this.assertEmailAvailable(parsed.email, id)
    }

    return this.users.update(id, parsed)
  }

  async setStatus(id: string, status: UserStatus): Promise<User> {
    const parsedStatus = parseWithSchema(userStatusSchema, status)

    return this.update(id, { status: parsedStatus })
  }

  async delete(id: string): Promise<void> {
    await this.getById(id)

    const notifications = await this.notifications.findAll(
      { userId: id },
      { page: 1, pageSize: 1 }
    )

    if (notifications.total > 0) {
      throw new AppError({
        code: "CONFLICT",
        message: "This user still has notifications and cannot be deleted.",
        details: { userId: id },
      })
    }

    const auditLogs = await this.auditLogs.findAll(
      { actorId: id },
      { page: 1, pageSize: 1 }
    )

    if (auditLogs.total > 0) {
      throw new AppError({
        code: "CONFLICT",
        message: "This user is referenced by audit logs and cannot be deleted.",
        details: { userId: id },
      })
    }

    await this.users.delete(id)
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
