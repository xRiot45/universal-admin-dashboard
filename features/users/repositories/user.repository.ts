import type {
  PaginatedResult,
  PaginationParams,
  SortParams,
} from "@/lib/types/data"

import type {
  CreateUserInput,
  UpdateUserInput,
  User,
  UserFilters,
} from "../types/user.types"

export interface UserRepository {
  findAll(
    filters: UserFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<User>>

  findById(id: string): Promise<User | null>
  create(input: CreateUserInput): Promise<User>
  update(id: string, input: UpdateUserInput): Promise<User>
  delete(id: string): Promise<void>
}
