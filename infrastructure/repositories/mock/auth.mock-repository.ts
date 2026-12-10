import type { AuthRepository } from "@/features/auth/repositories/auth.repository"
import type { AuthUser } from "@/features/auth/types/auth.types"
import {
  DEMO_PASSWORD,
  getDemoAccount,
} from "@/infrastructure/mock/accounts/demo-accounts"
import { createRolesFixture } from "@/infrastructure/mock/datasets/roles.mock"
import { createUsersFixture } from "@/infrastructure/mock/datasets/users.mock"
import { AppError } from "@/lib/types/errors"

const INVALID_CREDENTIALS = {
  code: "UNAUTHORIZED" as const,
  message: "Email or password is incorrect.",
}

export class MockAuthRepository implements AuthRepository {
  async login(email: string, password: string): Promise<AuthUser> {
    const account = getDemoAccount(email)

    if (
      !account ||
      password !== DEMO_PASSWORD ||
      password !== account.password
    ) {
      throw new AppError(INVALID_CREDENTIALS)
    }

    const user = createUsersFixture().find(
      (candidate) => candidate.id === account.userId
    )
    const role = createRolesFixture().find(
      (candidate) => candidate.id === user?.roleId
    )

    if (!user || !role || role.key !== account.roleKey) {
      throw new AppError({
        code: "CONFIG_ERROR",
        message: "The demo account fixture is inconsistent.",
        details: { accountId: account.id },
      })
    }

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
}
