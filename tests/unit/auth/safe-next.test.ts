import { describe, expect, it } from "vitest"

import { getSafeNextPath } from "@/features/auth/utils/safe-next"

const FALLBACK = "/dashboard"

describe("getSafeNextPath", () => {
  it("keeps internal paths with query strings", () => {
    expect(getSafeNextPath("/users")).toBe("/users")
    expect(getSafeNextPath("/users?page=2")).toBe("/users?page=2")
    expect(getSafeNextPath("/settings#appearance")).toBe("/settings#appearance")
  })

  it("rejects external and protocol-relative destinations", () => {
    expect(getSafeNextPath("https://evil.example")).toBe(FALLBACK)
    expect(getSafeNextPath("//evil.example")).toBe(FALLBACK)
    expect(getSafeNextPath("\\\\evil.example")).toBe(FALLBACK)
    expect(getSafeNextPath("/%5C%5Cevil.example")).toBe(FALLBACK)
    expect(getSafeNextPath("/%2F%2Fevil.example")).toBe(FALLBACK)
    expect(getSafeNextPath("javascript:alert(1)")).toBe(FALLBACK)
    expect(getSafeNextPath("users")).toBe(FALLBACK)
    expect(getSafeNextPath(null)).toBe(FALLBACK)
    expect(getSafeNextPath("")).toBe(FALLBACK)
  })

  it("rejects auth destinations to prevent redirect loops", () => {
    for (const path of [
      "/login",
      "/login?next=/dashboard",
      "/register",
      "/forgot-password",
      "/reset-password",
      "/verify-email",
      "/two-factor",
      "/session-expired",
      "/unauthorized",
      "/access-denied",
    ]) {
      expect(getSafeNextPath(path)).toBe(FALLBACK)
    }
  })
})
