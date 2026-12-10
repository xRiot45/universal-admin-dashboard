import type { AuthSession } from "@/features/auth/types/auth.types"

export type AuthSessionLoadResult =
  | { status: "valid"; session: AuthSession }
  | { status: "empty" }
  | { status: "invalid" }

export interface AuthSessionStore {
  load(): AuthSessionLoadResult
  save(session: AuthSession): void
  clear(): void
}
