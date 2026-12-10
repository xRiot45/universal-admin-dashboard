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
  CreateRoleInput,
  Role,
  RoleFilters,
  UpdateRoleInput,
} from "@/features/roles/types/role.types"
import type { RoleRepository } from "@/features/roles/repositories/role.repository"
import type { MockDatabase } from "@/infrastructure/mock/store/mock-database"
import { nextId } from "@/infrastructure/mock/store/next-id"

const SORT_FIELDS = new Set(["name", "createdAt", "updatedAt"])
const DEFAULT_SORT: SortParams[] = [{ id: "name", desc: false }]

export class MockRoleRepository implements RoleRepository {
  constructor(private readonly database: MockDatabase) {}

  async findAll(
    filters: RoleFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<Role>> {
    const roles = this.database
      .getSnapshot()
      .roles.filter(
        (role) =>
          matchesSearch(
            [role.name, role.description, role.key],
            filters.search
          ) &&
          (!filters.permission || role.permissions.includes(filters.permission))
      )

    return paginate(
      applySort(roles, sort, SORT_FIELDS, DEFAULT_SORT),
      normalizePagination(pagination)
    )
  }

  async findById(id: string): Promise<Role | null> {
    return (
      this.database.getSnapshot().roles.find((role) => role.id === id) ?? null
    )
  }

  async create(input: CreateRoleInput): Promise<Role> {
    const now = this.database.clock.now().toISOString()
    let created: Role | null = null

    this.database.mutate((draft) => {
      created = {
        ...input,
        id: nextId(draft, "roles"),
        description: input.description ?? "",
        createdAt: now,
        updatedAt: now,
      }
      draft.roles.push(created)
    })

    if (!created) {
      throw new AppError({
        code: "UNKNOWN",
        message: "The role could not be created.",
      })
    }

    return created
  }

  async update(id: string, input: UpdateRoleInput): Promise<Role> {
    const now = this.database.clock.now().toISOString()
    let updated: Role | null = null

    this.database.mutate((draft) => {
      const index = draft.roles.findIndex((role) => role.id === id)

      if (index === -1) {
        throw new AppError({
          code: "NOT_FOUND",
          message: `Role ${id} was not found.`,
        })
      }

      updated = {
        ...draft.roles[index]!,
        ...input,
        updatedAt: now,
      }
      draft.roles[index] = updated
    })

    if (!updated) {
      throw new AppError({
        code: "NOT_FOUND",
        message: `Role ${id} was not found.`,
      })
    }

    return updated
  }

  async delete(id: string): Promise<void> {
    this.database.mutate((draft) => {
      const index = draft.roles.findIndex((role) => role.id === id)

      if (index === -1) {
        throw new AppError({
          code: "NOT_FOUND",
          message: `Role ${id} was not found.`,
        })
      }

      draft.roles.splice(index, 1)
    })
  }
}
