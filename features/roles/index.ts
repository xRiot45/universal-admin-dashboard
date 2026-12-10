export {
  PERMISSIONS,
  ROLE_KEYS,
  type BuiltInRoleKey,
  type CreateCustomRoleInput,
  type CreateRoleInput,
  type CustomRoleKey,
  type Permission,
  type Role,
  type RoleFilters,
  type RoleKey,
  type RoleListRow,
  type UpdateRoleInput,
} from "./types/role.types"
export type { RoleRepository } from "./repositories/role.repository"
export { RoleService } from "./services/role.service"
export {
  createCustomRoleSchema,
  createRoleSchema,
  customRoleKeySchema,
  roleKeySchema,
  roleSchema,
  updateRoleSchema,
} from "./schemas/role.schema"
export { ensureUniqueRoleKey, generateCustomRoleKey } from "./utils/role-key"
export { useRole } from "./hooks/use-role"
export { useRoleOptions, useRoles } from "./hooks/use-roles"
export {
  getPermissionLabel,
  PERMISSION_GROUPS,
  PERMISSION_LABELS,
  type PermissionGroup,
} from "./config/permission-groups"
