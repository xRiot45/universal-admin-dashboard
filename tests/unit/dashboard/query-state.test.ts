import { describe, expect, it } from "vitest"

import { parseDashboardPreviewState } from "@/features/dashboard/utils/query-state"

describe("dashboard preview query state", () => {
  it("parses supported QA states", () => {
    expect(parseDashboardPreviewState("empty")).toBe("empty")
    expect(parseDashboardPreviewState("error")).toBe("error")
  })

  it("ignores unsupported values", () => {
    expect(parseDashboardPreviewState(null)).toBeUndefined()
    expect(parseDashboardPreviewState("ready")).toBeUndefined()
    expect(parseDashboardPreviewState(["empty"])).toBeUndefined()
  })
})
