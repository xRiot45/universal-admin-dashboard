import { describe, expect, it } from "vitest"

import {
  changePasswordSchema,
  profileSchema,
} from "@/features/profile/schemas/profile.schema"

describe("profile schema", () => {
  it("accepts name, email, and an optional avatar", () => {
    expect(
      profileSchema.safeParse({
        name: "Alex Super Admin",
        email: "ALEX@example.com",
      }).success
    ).toBe(true)
    expect(
      profileSchema.safeParse({
        name: "Alex Super Admin",
        email: "alex@example.com",
        avatar: "https://example.com/avatar.png",
      }).success
    ).toBe(true)
    expect(
      profileSchema.safeParse({
        name: "Alex Super Admin",
        email: "alex@example.com",
        avatar: "",
      }).success
    ).toBe(true)
    expect(
      profileSchema.safeParse({
        name: "Alex Super Admin",
        email: "alex@example.com",
        avatar: null,
      }).success
    ).toBe(true)
  })

  it("rejects an invalid avatar URL and short name", () => {
    expect(
      profileSchema.safeParse({
        name: "A",
        email: "alex@example.com",
      }).success
    ).toBe(false)
    expect(
      profileSchema.safeParse({
        name: "Alex",
        email: "alex@example.com",
        avatar: "not-a-url",
      }).success
    ).toBe(false)
  })

  it("validates the password simulation form", () => {
    expect(
      changePasswordSchema.safeParse({
        currentPassword: "demo1234",
        newPassword: "newpassword",
        confirmPassword: "newpassword",
      }).success
    ).toBe(true)
    expect(
      changePasswordSchema.safeParse({
        currentPassword: "demo1234",
        newPassword: "newpassword",
        confirmPassword: "different",
      }).success
    ).toBe(false)
  })
})
