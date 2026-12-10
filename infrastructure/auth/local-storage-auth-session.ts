import { authSessionSchema } from "@/features/auth/schemas/auth-session.schema"
import type {
  AuthSessionLoadResult,
  AuthSessionStore,
} from "@/features/auth/repositories/auth-session.store"
import type { AuthSession } from "@/features/auth/types/auth.types"
import { AppError } from "@/lib/types/errors"
import type { StorageLike } from "@/infrastructure/mock/persistence/persistence.types"

export const AUTH_SESSION_STORAGE_KEY = "uad-auth-session-v1"

export class LocalStorageAuthSessionStore implements AuthSessionStore {
  constructor(private readonly storage?: StorageLike) {}

  load(): AuthSessionLoadResult {
    const storage = this.getStorage()

    if (!storage) {
      return { status: "empty" }
    }

    let raw: string | null

    try {
      raw = storage.getItem(AUTH_SESSION_STORAGE_KEY)
    } catch {
      return { status: "empty" }
    }

    if (!raw) {
      return { status: "empty" }
    }

    try {
      const parsed = authSessionSchema.safeParse(JSON.parse(raw))

      if (!parsed.success) {
        this.remove(storage)
        return { status: "invalid" }
      }

      return { status: "valid", session: parsed.data }
    } catch {
      this.remove(storage)
      return { status: "invalid" }
    }
  }

  save(session: AuthSession): void {
    const storage = this.getStorage()

    if (!storage) {
      throw new AppError({
        code: "STORAGE_ERROR",
        message: "The session could not be saved.",
      })
    }

    try {
      storage.setItem(AUTH_SESSION_STORAGE_KEY, JSON.stringify(session))
    } catch (cause) {
      throw new AppError({
        code: "STORAGE_ERROR",
        message: "The session could not be saved.",
        cause,
      })
    }
  }

  clear(): void {
    const storage = this.getStorage()

    if (storage) {
      this.remove(storage)
    }
  }

  private remove(storage: StorageLike): void {
    try {
      storage.removeItem(AUTH_SESSION_STORAGE_KEY)
    } catch {
      // A blocked storage remove must not break auth state transitions.
    }
  }

  private getStorage(): StorageLike | null {
    if (this.storage) {
      return this.storage
    }

    if (typeof window === "undefined") {
      return null
    }

    try {
      return window.localStorage
    } catch {
      return null
    }
  }
}
