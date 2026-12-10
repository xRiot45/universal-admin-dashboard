import {
  getDashboardPreset,
  type DashboardPresetId,
} from "@/composition/presets"
import type { DashboardFixture } from "@/features/dashboard/types/dashboard.types"
import { createDashboardFixture } from "@/infrastructure/mock/datasets/dashboard.mock"
import { AppError } from "@/lib/types/errors"
import type { DashboardRepository } from "@/features/dashboard/repositories/dashboard.repository"

export class MockDashboardRepository implements DashboardRepository {
  async getFixture(presetId: DashboardPresetId): Promise<DashboardFixture> {
    if (!getDashboardPreset(presetId)) {
      throw new AppError({
        code: "CONFIG_ERROR",
        message: `Dashboard preset ${presetId} was not found.`,
      })
    }

    return createDashboardFixture(presetId)
  }
}
