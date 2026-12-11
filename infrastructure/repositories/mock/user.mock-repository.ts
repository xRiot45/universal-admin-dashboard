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
  CreateUserInput,
  UpdateUserInput,
  User,
  UserFilters,
} from "@/features/users/types/user.types"
import type { UserRepository } from "@/features/users/repositories/user.repository"
import type { MockDatabase } from "@/infrastructure/mock/store/mock-database"
import { nextId } from "@/infrastructure/mock/store/next-id"

const SORT_FIELDS = new Set([
  "name",
  "email",
  "status",
  "createdAt",
  "updatedAt",
])

const DEFAULT_SORT: SortParams[] = [{ id: "createdAt", desc: true }]

export class MockUserRepository implements UserRepository {
  constructor(private readonly database: MockDatabase) {}

  async findAll(
    filters: UserFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<User>> {
    const users = this.database
      .getSnapshot()
      .users.filter(
        (user) =>
          matchesSearch([user.name, user.email], filters.search) &&
          (!filters.roleId?.length || filters.roleId.includes(user.roleId)) &&
          (!filters.status?.length || filters.status.includes(user.status))
      )

    return paginate(
      applySort(users, sort, SORT_FIELDS, DEFAULT_SORT),
      normalizePagination(pagination)
    )
  }

  async findById(id: string): Promise<User | null> {
    return (
      this.database.getSnapshot().users.find((user) => user.id === id) ?? null
    )
  }

  async create(input: CreateUserInput): Promise<User> {
    const now = this.database.clock.now().toISOString()
    let created: User | null = null

    this.database.mutate((draft) => {
      created = {
        ...input,
        id: nextId(draft, "users"),
        email: input.email.toLowerCase(),
        status: input.status ?? "active",
        createdAt: now,
        updatedAt: now,
      }
      draft.users.unshift(created)
    })

    if (!created) {
      throw new AppError({
        code: "UNKNOWN",
        message: "The user could not be created.",
      })
    }

    return created
  }

  async update(id: string, input: UpdateUserInput): Promise<User> {
    const now = this.database.clock.now().toISOString()
    let updated: User | null = null

    this.database.mutate((draft) => {
      const index = draft.users.findIndex((user) => user.id === id)

      if (index === -1) {
        throw new AppError({
          code: "NOT_FOUND",
          message: `User ${id} was not found.`,
        })
      }

      const existing = draft.users[index]!
      const { avatar, ...fields } = input
      const next: User = {
        ...existing,
        ...fields,
        email: input.email?.toLowerCase() ?? existing.email,
        updatedAt: now,
      }

      if (avatar === null) {
        delete next.avatar
      } else if (avatar) {
        next.avatar = avatar
      }

      updated = next
      draft.users[index] = next
    })

    if (!updated) {
      throw new AppError({
        code: "NOT_FOUND",
        message: `User ${id} was not found.`,
      })
    }

    return updated
  }

  async delete(id: string): Promise<void> {
    this.database.mutate((draft) => {
      const index = draft.users.findIndex((user) => user.id === id)

      if (index === -1) {
        throw new AppError({
          code: "NOT_FOUND",
          message: `User ${id} was not found.`,
        })
      }

      draft.users.splice(index, 1)
    })
  }
}
