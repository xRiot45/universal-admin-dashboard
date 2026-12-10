import type { Permission, RoleKey } from "@/features/roles"

export type AuthStatus =
  "loading" | "authenticated" | "anonymous" | "expired" | "invalid"

export interface AuthUser {
  id: string
  name: string
  email: string
  avatar?: string
  roles: RoleKey[]
  roleLabel: string
  permissions: Permission[]
}

export interface AuthSession {
  version: 1
  user: AuthUser
  issuedAt: string
  expiresAt: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export type AuthRestoreResult =
  | { status: "authenticated"; session: AuthSession }
  | { status: "expired" }
  | { status: "invalid" }
  | { status: "anonymous" }
