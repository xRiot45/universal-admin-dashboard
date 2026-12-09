import { ZodError } from "zod"

export type AppErrorCode =
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "CONFLICT"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NETWORK_ERROR"
  | "STORAGE_ERROR"
  | "CONFIG_ERROR"
  | "UNKNOWN"

export interface AppErrorOptions {
  code: AppErrorCode
  message: string
  details?: unknown
  cause?: unknown
}

export class AppError extends Error {
  readonly code: AppErrorCode
  readonly details?: unknown

  constructor({ code, message, details, cause }: AppErrorOptions) {
    super(message)

    this.name = "AppError"
    this.code = code
    this.details = details

    if (cause !== undefined) {
      this.cause = cause
    }
  }
}

export function isAppError(value: unknown): value is AppError {
  return value instanceof AppError
}

export function toAppError(error: unknown): AppError {
  if (isAppError(error)) {
    return error
  }

  if (error instanceof ZodError) {
    return new AppError({
      code: "VALIDATION_ERROR",
      message: "The submitted data is invalid.",
      details: error.issues,
      cause: error,
    })
  }

  if (error instanceof Error) {
    return new AppError({
      code: "UNKNOWN",
      message: "An unexpected error occurred.",
      cause: error,
    })
  }

  return new AppError({
    code: "UNKNOWN",
    message: "An unexpected error occurred.",
    details: error,
  })
}
