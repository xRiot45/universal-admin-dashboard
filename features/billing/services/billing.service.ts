import type { BillingRepository } from "../repositories/billing.repository"
import type { BillingSnapshot } from "../types/billing.types"

export class BillingService {
  constructor(private readonly billing: BillingRepository) {}

  async getSnapshot(): Promise<BillingSnapshot> {
    return this.billing.getSnapshot()
  }
}
