import type { AuthRepository } from "@/features/auth/repositories/auth.repository"
import type { AuthSessionStore } from "@/features/auth/repositories/auth-session.store"
import { loginSchema } from "@/features/auth/schemas/auth.schema"
import type {
  AuthRestoreResult,
  AuthSession,
  AuthUser,
  LoginCredentials,
} from "@/features/auth/types/auth.types"
import type { Clock } from "@/lib/utils/clock"
import { AppError } from "@/lib/types/errors"
import { parseWithSchema } from "@/lib/utils/validation"

const SESSION_DURATION_MS = 8 * 60 * 60 * 1000

export class AuthService {
  constructor(
    private readonly repository: AuthRepository,
    private readonly sessionStore: AuthSessionStore,
    private readonly clock: Clock
  ) {}

  async login(credentials: LoginCredentials): Promise<AuthSession> {
    const parsed = parseWithSchema(loginSchema, credentials)
    const user = await this.repository.login(parsed.email, parsed.password)
    const issuedAt = this.clock.now()
    const session: AuthSession = {
      version: 1,
      user,
      issuedAt: issuedAt.toISOString(),
      expiresAt: new Date(
        issuedAt.getTime() + SESSION_DURATION_MS
      ).toISOString(),
    }

    this.sessionStore.save(session)

    return session
  }

  restore(): AuthRestoreResult {
    const loaded = this.sessionStore.load()

    if (loaded.status === "empty") {
      return { status: "anonymous" }
    }

    if (loaded.status === "invalid") {
      this.sessionStore.clear()
      return { status: "invalid" }
    }

    if (this.isExpired(loaded.session)) {
      this.sessionStore.clear()
      return { status: "expired" }
    }

    return { status: "authenticated", session: loaded.session }
  }

  logout(): void {
    this.sessionStore.clear()
  }

  getSession(): AuthSession | null {
    const loaded = this.sessionStore.load()

    if (loaded.status === "invalid") {
      this.sessionStore.clear()
      return null
    }

    if (loaded.status !== "valid") {
      return null
    }

    if (this.isExpired(loaded.session)) {
      this.sessionStore.clear()
      return null
    }

    return loaded.session
  }

  updateSessionUser(user: AuthUser): AuthSession {
    const session = this.getSession()

    if (!session) {
      throw new AppError({
        code: "UNAUTHORIZED",
        message: "There is no active session to update.",
      })
    }

    const updated: AuthSession = { ...session, user }
    this.sessionStore.save(updated)

    return updated
  }

  private isExpired(session: AuthSession): boolean {
    return Date.parse(session.expiresAt) <= this.clock.now().getTime()
  }
}
