import { AuthService } from "@/features/auth/services/auth.service"
import { LocalStorageAuthSessionStore } from "@/infrastructure/auth/local-storage-auth-session"
import { MockAuthRepository } from "@/infrastructure/repositories/mock/auth.mock-repository"
import { systemClock } from "@/lib/utils/clock"

export function createAuthService(): AuthService {
  return new AuthService(
    new MockAuthRepository(),
    new LocalStorageAuthSessionStore(),
    systemClock
  )
}
