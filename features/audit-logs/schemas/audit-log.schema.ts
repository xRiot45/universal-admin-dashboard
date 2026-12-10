import { z } from "zod"

type JsonValue =
  string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue }

const jsonValueSchema: z.ZodType<JsonValue> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(jsonValueSchema),
    z.record(z.string(), jsonValueSchema),
  ])
)

export const auditLogSchema = z.strictObject({
  id: z.string().min(1),
  actorId: z.string().min(1),
  action: z.string().trim().min(1).max(80),
  entityType: z.string().trim().min(1).max(60),
  entityId: z.string().min(1),
  summary: z.string().trim().min(1).max(240),
  metadata: z.record(z.string(), jsonValueSchema).optional(),
  ipAddress: z.ipv4().optional(),
  createdAt: z.iso.datetime(),
})
