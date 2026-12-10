import type { AuthUser } from "@/features/auth"
import type { Role } from "@/features/roles"
import type { User } from "@/features/users"

export interface ProfileData {
  user: User
  role: Role
}

export interface UpdateProfileInput {
  name: string
  email: string
  avatar?: string | null
}

export interface ProfileUpdateResult {
  user: User
  authUser: AuthUser
}
