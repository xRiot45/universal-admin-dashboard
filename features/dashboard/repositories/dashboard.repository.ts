import type {
  DashboardFixture,
  DashboardQuery,
} from "@/features/dashboard/types/dashboard.types"

export interface DashboardRepository {
  getFixture(presetId: DashboardQuery["presetId"]): Promise<DashboardFixture>
}
