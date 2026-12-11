import { z } from "zod"

export const TABLE_LAYOUT_STORAGE_PREFIX = "uad-table-layout-v1:"

export const tableLayoutSchema = z.strictObject({
  version: z.literal(1),
  visibility: z.record(z.string(), z.boolean()),
  order: z.array(z.string()),
  sizing: z.record(z.string(), z.number().min(80).max(480)),
})

export type PersistedTableLayout = z.infer<typeof tableLayoutSchema>

export function getTableLayoutStorageKey(tableId: string): string {
  return `${TABLE_LAYOUT_STORAGE_PREFIX}${tableId}`
}

export function parseTableLayout(
  raw: string | null
): PersistedTableLayout | null {
  if (!raw) {
    return null
  }

  try {
    const parsed = tableLayoutSchema.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : null
  } catch {
    return null
  }
}
