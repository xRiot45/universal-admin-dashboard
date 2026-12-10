import { describe, expect, it } from "vitest"

import { getMockIpAddress } from "@/lib/utils/mock-ip"
import { getAuditActionLabel } from "@/features/audit-logs/config/audit-actions"

describe("audit helpers", () => {
  it("creates a deterministic mock IPv4 address", () => {
    const first = getMockIpAddress("usr_0001")
    const second = getMockIpAddress("usr_0001")

    expect(first).toBe(second)
    expect(first).toMatch(/^10\.0\.\d{1,3}\.\d{1,3}$/)
  })

  it("labels known actions and falls back to the raw key", () => {
    expect(getAuditActionLabel("file.uploaded")).toBe("File uploaded")
    expect(getAuditActionLabel("unknown.action")).toBe("unknown.action")
  })
})
