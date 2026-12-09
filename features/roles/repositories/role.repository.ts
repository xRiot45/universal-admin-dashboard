import type {
  PaginatedResult,
  PaginationParams,
  SortParams,
} from "@/lib/types/data"

import type {
  CreateRoleInput,
  Role,
  RoleFilters,
  UpdateRoleInput,
} from "../types/role.types"

export interface RoleRepository {
  findAll(
    filters: RoleFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<Role>>

  findById(id: string): Promise<Role | null>
  create(input: CreateRoleInput): Promise<Role>
  update(id: string, input: UpdateRoleInput): Promise<Role>
  delete(id: string): Promise<void>
}
