import { describe, expect, it } from "vitest"

import { DASHBOARD_PRESETS, getDashboardPreset } from "@/composition/presets"
import { DashboardService } from "@/features/dashboard/services/dashboard.service"
import type { DashboardRepository } from "@/features/dashboard/repositories/dashboard.repository"
import type { DashboardFixture } from "@/features/dashboard/types/dashboard.types"
import { DASHBOARD_RANGES } from "@/features/dashboard/types/dashboard.types"
import { createDashboardFixture } from "@/infrastructure/mock/datasets/dashboard.mock"

class FakeRepository implements DashboardRepository {
  constructor(
    private readonly fixture = createDashboardFixture("general-business"),
    private readonly shouldThrow = false
  ) {}

  async getFixture(): Promise<DashboardFixture> {
    if (this.shouldThrow) {
      throw new Error("repository failure")
    }

    return this.fixture
  }
}

function createService(options?: {
  fixture?: DashboardFixture
  shouldThrow?: boolean
}) {
  return new DashboardService(
    new FakeRepository(
      options?.fixture ?? createDashboardFixture("general-business"),
      options?.shouldThrow
    )
  )
}

describe("DashboardService", () => {
  it("returns ordered widgets for every preset and range", async () => {
    for (const preset of DASHBOARD_PRESETS) {
      const service = createService({
        fixture: createDashboardFixture(preset.id),
      })

      for (const range of DASHBOARD_RANGES) {
        const result = await service.getDashboard({
          presetId: preset.id,
          range,
        })

        expect(result.status).toBe("ready")

        if (result.status !== "ready") {
          continue
        }

        expect(
          result.snapshot.widgets.map((widget) => widget.config.order)
        ).toEqual(
          preset.widgets
            .filter((widget) => widget.visible)
            .map((widget) => widget.order)
        )
        expect(result.snapshot.widgets).toHaveLength(
          preset.id === "general-business" ? 6 : 5
        )
        expect(result.snapshot.period.range).toBe(range)
      }
    }
  })

  it("builds metric, chart, activity, and record data", async () => {
    const service = createService({
      fixture: createDashboardFixture("general-business"),
    })
    const result = await service.getDashboard({
      presetId: "general-business",
      range: 30,
    })

    expect(result.status).toBe("ready")

    if (result.status !== "ready") {
      return
    }

    const metric = result.snapshot.widgets.find(
      (widget) => widget.kind === "metric"
    )
    const line = result.snapshot.widgets.find(
      (widget) => widget.kind === "line"
    )
    const activity = result.snapshot.widgets.find(
      (widget) => widget.kind === "activity"
    )
    const table = result.snapshot.widgets.find(
      (widget) => widget.kind === "table"
    )
    const actions = result.snapshot.widgets.find(
      (widget) => widget.kind === "actions"
    )

    expect(metric?.kind === "metric" && metric.data.metrics).toHaveLength(4)
    expect(metric?.kind === "metric" && metric.data.metrics[0]?.emphasis).toBe(
      "primary"
    )
    expect(line?.kind === "line" && line.data.points).toHaveLength(30)
    expect(
      activity?.kind === "activity" && activity.data.items.length
    ).toBeLessThanOrEqual(6)
    expect(
      table?.kind === "table" && table.data.rows.length
    ).toBeLessThanOrEqual(5)
    expect(actions?.kind === "actions" && actions.data.moduleIds).toEqual([
      "users",
      "reports",
      "files",
      "settings",
    ])
  })

  it("returns empty and error results without leaking details", async () => {
    const service = createService()

    expect(
      await service.getDashboard({
        presetId: "general-business",
        range: 30,
        previewState: "empty",
      })
    ).toMatchObject({ status: "empty" })

    expect(
      await service.getDashboard({
        presetId: "general-business",
        range: 30,
        previewState: "error",
      })
    ).toEqual({
      status: "error",
      message: "Dashboard data could not be loaded.",
      retryable: true,
    })
  })

  it("turns repository failures and unknown presets into error results", async () => {
    const service = createService({ shouldThrow: true })

    expect(
      await service.getDashboard({
        presetId: "general-business",
        range: 30,
      })
    ).toMatchObject({ status: "error" })

    const known = createService()
    expect(
      await known.getDashboard({
        presetId: "unknown" as never,
        range: 30,
      })
    ).toMatchObject({ status: "error" })
  })

  it("keeps snapshot category totals aligned with the preset KPIs", async () => {
    const saas = createService({ fixture: createDashboardFixture("saas") })
    const saasResult = await saas.getDashboard({
      presetId: "saas",
      range: 30,
    })

    expect(saasResult.status).toBe("ready")

    if (saasResult.status === "ready") {
      const donut = saasResult.snapshot.widgets.find(
        (widget) => widget.kind === "donut"
      )

      expect(donut?.kind === "donut" && donut.data.total).toBeGreaterThan(400)
      expect(donut?.kind === "donut" && donut.data.total).toBeLessThan(550)
    }

    const project = createService({
      fixture: createDashboardFixture("project-management"),
    })
    const projectResult = await project.getDashboard({
      presetId: "project-management",
      range: 14,
    })

    expect(projectResult.status).toBe("ready")

    if (projectResult.status === "ready") {
      const bar = projectResult.snapshot.widgets.find(
        (widget) => widget.kind === "bar"
      )
      const total =
        bar?.kind === "bar"
          ? bar.data.categories.reduce((sum, item) => sum + item.current, 0)
          : 0

      expect(total).toBeGreaterThan(50)
      expect(total).toBeLessThan(110)
    }
  })

  it("keeps widget titles from the preset", async () => {
    const service = createService({ fixture: createDashboardFixture("crm") })
    const result = await service.getDashboard({ presetId: "crm", range: 30 })

    expect(result.status).toBe("ready")

    if (result.status === "ready") {
      expect(
        result.snapshot.widgets.map((widget) => widget.config.title)
      ).toEqual([
        "Pipeline health",
        "Lead trend",
        "Pipeline by stage",
        "Follow-up activity",
        "Recent deals",
      ])
      expect(getDashboardPreset("crm")?.defaultRange).toBe(30)
    }
  })
})
