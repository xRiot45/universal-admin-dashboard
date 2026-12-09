import type { ZodType } from "zod"

import { toAppError } from "@/lib/types/errors"

export function parseWithSchema<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input)

  if (!result.success) {
    throw toAppError(result.error)
  }

  return result.data
}
