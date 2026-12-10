import type { AuthUser } from "@/features/auth/types/auth.types"

export interface AuthRepository {
  login(email: string, password: string): Promise<AuthUser>
}
