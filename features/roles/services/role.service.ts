import type {
  PaginatedResult,
  PaginationParams,
  SortParams,
} from "@/lib/types/data"
import { AppError } from "@/lib/types/errors"
import { parseWithSchema } from "@/lib/utils/validation"

import type { UserRepository } from "@/features/users/repositories/user.repository"
import type {
  CreateRoleInput,
  Role,
  RoleFilters,
  UpdateRoleInput,
} from "../types/role.types"
import type { RoleRepository } from "../repositories/role.repository"
import { createRoleSchema, updateRoleSchema } from "../schemas/role.schema"

export class RoleService {
  constructor(
    private readonly roles: RoleRepository,
    private readonly users: UserRepository
  ) {}

  async list(
    filters: RoleFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<Role>> {
    return this.roles.findAll(filters, pagination, sort)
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

  async create(input: CreateRoleInput): Promise<Role> {
    const parsed = parseWithSchema(createRoleSchema, input)
    await this.assertNameAvailable(parsed.name)
    await this.assertKeyAvailable(parsed.key)

    return this.roles.create(parsed)
  }

  async update(id: string, input: UpdateRoleInput): Promise<Role> {
    const parsed = parseWithSchema(updateRoleSchema, input)
    await this.getById(id)

    if (parsed.name) {
      await this.assertNameAvailable(parsed.name, id)
    }

    if (parsed.key) {
      await this.assertKeyAvailable(parsed.key, id)
    }

    return this.roles.update(id, parsed)
  }

  async delete(id: string): Promise<void> {
    await this.getById(id)

    const users = await this.users.findAll(
      { roleId: id },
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
  }

  private async assertNameAvailable(
    name: string,
    excludeId?: string
  ): Promise<void> {
    const normalized = name.toLowerCase()
    const matches = await this.roles.findAll(
      { search: normalized },
      { page: 1, pageSize: 100 }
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
    key: Role["key"],
    excludeId?: string
  ): Promise<void> {
    const matches = await this.roles.findAll({}, { page: 1, pageSize: 100 })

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
