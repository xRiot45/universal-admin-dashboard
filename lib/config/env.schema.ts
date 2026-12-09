import { z } from "zod"

export const serverEnvSchema = z
  .object({
    DATA_SOURCE: z.enum(["mock", "api"]).default("mock"),
    API_BASE_URL: z.url().or(z.literal("")).default(""),
    API_TIMEOUT: z.coerce.number().int().positive().max(120000).default(10000),
  })
  .superRefine((value, context) => {
    if (value.DATA_SOURCE === "api" && !value.API_BASE_URL) {
      context.addIssue({
        code: "custom",
        path: ["API_BASE_URL"],
        message: "API_BASE_URL is required when DATA_SOURCE is api.",
      })
    }
  })

export const clientEnvSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default("Universal Admin Dashboard"),
  NEXT_PUBLIC_APP_URL: z.url().default("http://localhost:3000"),
  NEXT_PUBLIC_APP_ENV: z
    .enum(["development", "staging", "production"])
    .default("development"),
  NEXT_PUBLIC_MOCK_PERSISTENCE: z.enum(["memory", "local"]).default("memory"),
})

export type ServerEnv = z.infer<typeof serverEnvSchema>
export type ClientEnv = z.infer<typeof clientEnvSchema>

export function parseServerEnv(
  input: Record<string, string | undefined>
): ServerEnv {
  return serverEnvSchema.parse(input)
}

export function parseClientEnv(
  input: Record<string, string | undefined>
): ClientEnv {
  return clientEnvSchema.parse(input)
}
