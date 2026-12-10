const FALLBACK = "/dashboard"
const AUTH_PATHS = new Set([
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/two-factor",
  "/session-expired",
  "/unauthorized",
  "/access-denied",
])

export function getSafeNextPath(value: string | null): string {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    /[\u0000-\u001f]/.test(value)
  ) {
    return FALLBACK
  }

  try {
    const url = new URL(value, "http://uad.local")

    if (url.origin !== "http://uad.local") {
      return FALLBACK
    }

    const path = decodeURIComponent(url.pathname).toLowerCase()

    if (path.startsWith("//") || path.includes("\\")) {
      return FALLBACK
    }

    const normalized = path.length > 1 ? path.replace(/\/+$/, "") : path

    if (
      AUTH_PATHS.has(normalized) ||
      [...AUTH_PATHS].some((authPath) => normalized.startsWith(`${authPath}/`))
    ) {
      return FALLBACK
    }
  } catch {
    return FALLBACK
  }

  return value
}
