import type { BillingRepository } from "@/features/billing/repositories/billing.repository"
import { createBillingFixture } from "@/infrastructure/mock/datasets/billing.mock"

export class MockBillingRepository implements BillingRepository {
  async getSnapshot() {
    return createBillingFixture()
  }
}
