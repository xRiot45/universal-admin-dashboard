import { DashboardService } from "@/features/dashboard/services/dashboard.service"
import { MockDashboardRepository } from "@/infrastructure/repositories/mock/dashboard.mock-repository"

export function createDashboardService(): DashboardService {
  return new DashboardService(new MockDashboardRepository())
}
