import type { AuthUser } from "@/features/auth/types/auth.types"
import type { Role } from "@/features/roles/types/role.types"
import type { RoleService } from "@/features/roles/services/role.service"
import type {
  ProfileData,
  ProfileUpdateResult,
  UpdateProfileInput,
} from "@/features/profile/types/profile.types"
import { profileSchema } from "@/features/profile/schemas/profile.schema"
import type { User } from "@/features/users/types/user.types"
import type { UserService } from "@/features/users/services/user.service"
import { parseWithSchema } from "@/lib/utils/validation"

function toAuthUser(user: User, role: Role): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    roles: [role.key],
    roleLabel: role.name,
    permissions: role.permissions,
  }
}

export class ProfileService {
  constructor(
    private readonly users: UserService,
    private readonly roles: RoleService
  ) {}

  async getProfile(userId: string): Promise<ProfileData> {
    const user = await this.users.getById(userId)
    const role = await this.roles.getById(user.roleId)

    return { user, role }
  }

  async updateProfile(
    userId: string,
    input: UpdateProfileInput
  ): Promise<ProfileUpdateResult> {
    const parsed = parseWithSchema(profileSchema, input)
    const user = await this.users.update(userId, {
      name: parsed.name,
      email: parsed.email,
      avatar: parsed.avatar,
    })
    const role = await this.roles.getById(user.roleId)

    return { user, authUser: toAuthUser(user, role) }
  }
}
