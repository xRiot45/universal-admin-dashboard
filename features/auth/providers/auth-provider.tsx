"use client"

import * as React from "react"

import { createAuthService } from "@/composition/auth"
import { AUTH_SESSION_STORAGE_KEY } from "@/infrastructure/auth/local-storage-auth-session"
import type {
  AuthSession,
  AuthStatus,
  AuthUser,
  LoginCredentials,
} from "@/features/auth/types/auth.types"
import type { AuthRestoreResult } from "@/features/auth/types/auth.types"

interface AuthContextValue {
  user: AuthSession["user"] | null
  session: AuthSession | null
  status: AuthStatus
  isLoading: boolean
  login: (credentials: LoginCredentials) => Promise<AuthSession>
  logout: () => void
  refresh: () => void
  updateUser: (user: AuthUser) => void
}

const AuthContext = React.createContext<AuthContextValue | null>(null)

interface AuthState {
  status: AuthStatus
  session: AuthSession | null
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [service] = React.useState(() => createAuthService())
  const [state, setState] = React.useState<AuthState>({
    status: "loading",
    session: null,
  })

  const applyRestore = React.useCallback((result: AuthRestoreResult) => {
    if (result.status === "authenticated") {
      setState({ status: "authenticated", session: result.session })
      return
    }

    setState({ status: result.status, session: null })
  }, [])

  const refresh = React.useCallback(() => {
    applyRestore(service.restore())
  }, [applyRestore, service])

  React.useEffect(() => {
    // Restore must run after mount because localStorage is browser-only.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh()
  }, [refresh])

  React.useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key === null || event.key === AUTH_SESSION_STORAGE_KEY) {
        refresh()
      }
    }

    window.addEventListener("storage", onStorage)

    return () => {
      window.removeEventListener("storage", onStorage)
    }
  }, [refresh])

  const login = React.useCallback(
    async (credentials: LoginCredentials) => {
      const session = await service.login(credentials)
      setState({ status: "authenticated", session })
      return session
    },
    [service]
  )

  const logout = React.useCallback(() => {
    service.logout()
    setState({ status: "anonymous", session: null })
  }, [service])

  const updateUser = React.useCallback(
    (user: AuthUser) => {
      const session = service.updateSessionUser(user)
      setState({ status: "authenticated", session })
    },
    [service]
  )

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user: state.session?.user ?? null,
      session: state.session,
      status: state.status,
      isLoading: state.status === "loading",
      login,
      logout,
      refresh,
      updateUser,
    }),
    [state, login, logout, refresh, updateUser]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = React.useContext(AuthContext)

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.")
  }

  return context
}
