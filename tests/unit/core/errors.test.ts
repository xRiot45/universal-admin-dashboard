import { describe, expect, it } from "vitest"
import { z } from "zod"

import { AppError, isAppError, toAppError } from "@/lib/types/errors"

describe("AppError", () => {
  it("stores code, message, and details", () => {
    const error = new AppError({
      code: "NOT_FOUND",
      message: "User not found.",
      details: { id: "usr_0001" },
    })

    expect(error).toBeInstanceOf(Error)
    expect(error).toBeInstanceOf(AppError)
    expect(error.code).toBe("NOT_FOUND")
    expect(error.message).toBe("User not found.")
    expect(error.details).toEqual({ id: "usr_0001" })
    expect(isAppError(error)).toBe(true)
  })

  it("preserves an AppError through the mapper", () => {
    const error = new AppError({ code: "CONFLICT", message: "Conflict." })

    expect(toAppError(error)).toBe(error)
  })

  it("maps ZodError to VALIDATION_ERROR", () => {
    const result = z.object({ email: z.email() }).safeParse({ email: "nope" })

    expect(result.success).toBe(false)

    const error = toAppError(result.error)

    expect(error.code).toBe("VALIDATION_ERROR")
    expect(error.message).toBe("The submitted data is invalid.")
    expect(error.details).toBeDefined()
  })

  it("maps unknown errors without leaking the original message", () => {
    const error = toAppError(new Error("database password leaked"))

    expect(error.code).toBe("UNKNOWN")
    expect(error.message).toBe("An unexpected error occurred.")
    expect(error.cause).toBeInstanceOf(Error)
  })

  it("maps non-Error values", () => {
    const error = toAppError("boom")

    expect(error.code).toBe("UNKNOWN")
    expect(error.details).toBe("boom")
  })
})
