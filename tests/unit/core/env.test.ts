import { describe, expect, it } from "vitest"

import {
  parseClientEnv,
  parseServerEnv,
  serverEnvSchema,
} from "@/lib/config/env.schema"

describe("environment schemas", () => {
  it("uses safe defaults for mock development", () => {
    expect(parseServerEnv({})).toEqual({
      DATA_SOURCE: "mock",
      API_BASE_URL: "",
      API_TIMEOUT: 10000,
    })
    expect(parseClientEnv({})).toEqual({
      NEXT_PUBLIC_APP_NAME: "Universal Admin Dashboard",
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      NEXT_PUBLIC_APP_ENV: "development",
      NEXT_PUBLIC_MOCK_PERSISTENCE: "memory",
    })
  })

  it("rejects an invalid data source", () => {
    expect(() => parseServerEnv({ DATA_SOURCE: "database" })).toThrow()
  })

  it("requires an API URL when the API data source is selected", () => {
    expect(() => parseServerEnv({ DATA_SOURCE: "api" })).toThrow("API_BASE_URL")
    expect(
      parseServerEnv({
        DATA_SOURCE: "api",
        API_BASE_URL: "https://api.example.com",
      })
    ).toMatchObject({
      DATA_SOURCE: "api",
      API_BASE_URL: "https://api.example.com",
    })
  })

  it("coerces and bounds the API timeout", () => {
    expect(parseServerEnv({ API_TIMEOUT: "2500" }).API_TIMEOUT).toBe(2500)
    expect(() => parseServerEnv({ API_TIMEOUT: "0" })).toThrow()
    expect(() => parseServerEnv({ API_TIMEOUT: "999999" })).toThrow()
  })

  it("rejects an invalid persistence mode", () => {
    expect(() =>
      parseClientEnv({ NEXT_PUBLIC_MOCK_PERSISTENCE: "disk" })
    ).toThrow()
  })

  it("accepts the local persistence mode", () => {
    expect(
      parseClientEnv({ NEXT_PUBLIC_MOCK_PERSISTENCE: "local" })
        .NEXT_PUBLIC_MOCK_PERSISTENCE
    ).toBe("local")
  })

  it("exposes a schema that can be reused by tests", () => {
    expect(serverEnvSchema.safeParse({}).success).toBe(true)
  })
})
