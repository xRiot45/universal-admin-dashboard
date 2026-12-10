import { describe, expect, it } from "vitest"

import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  twoFactorSchema,
  verifyEmailSchema,
} from "@/features/auth/schemas/auth.schema"

describe("auth form schemas", () => {
  it("normalizes login email and requires a password", () => {
    expect(
      loginSchema.parse({
        email: "  ALEX@EXAMPLE.COM ",
        password: "demo1234",
      })
    ).toEqual({
      email: "alex@example.com",
      password: "demo1234",
    })

    expect(
      loginSchema.safeParse({ email: "alex@example.com", password: "" }).success
    ).toBe(false)
  })

  it("requires matching registration passwords", () => {
    const valid = {
      name: "Alex",
      email: "alex@example.com",
      password: "demo1234",
      confirmPassword: "demo1234",
    }

    expect(registerSchema.safeParse(valid).success).toBe(true)
    expect(
      registerSchema.safeParse({ ...valid, confirmPassword: "different" })
        .success
    ).toBe(false)
    expect(
      registerSchema.safeParse({ ...valid, password: "short" }).success
    ).toBe(false)
  })

  it("validates reset, forgot, verify, and two-factor forms", () => {
    expect(
      forgotPasswordSchema.safeParse({ email: "guest@example.com" }).success
    ).toBe(true)
    expect(
      resetPasswordSchema.safeParse({
        password: "demo1234",
        confirmPassword: "demo1234",
      }).success
    ).toBe(true)
    expect(
      resetPasswordSchema.safeParse({
        password: "demo1234",
        confirmPassword: "different",
      }).success
    ).toBe(false)
    expect(verifyEmailSchema.safeParse({ code: "123456" }).success).toBe(true)
    expect(verifyEmailSchema.safeParse({ code: "12345" }).success).toBe(false)
    expect(twoFactorSchema.safeParse({ code: "123456" }).success).toBe(true)
    expect(twoFactorSchema.safeParse({ code: "abcdef" }).success).toBe(false)
  })
})
