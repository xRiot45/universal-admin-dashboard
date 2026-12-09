export {
  PERMISSIONS,
  type CreateRoleInput,
  type Permission,
  type Role,
  type RoleFilters,
  type UpdateRoleInput,
} from "./types/role.types"
export type { RoleRepository } from "./repositories/role.repository"
export { RoleService } from "./services/role.service"
export {
  createRoleSchema,
  roleSchema,
  updateRoleSchema,
} from "./schemas/role.schema"
