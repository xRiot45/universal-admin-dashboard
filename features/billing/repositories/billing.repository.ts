import type { BillingSnapshot } from "../types/billing.types"

export interface BillingRepository {
  getSnapshot(): Promise<BillingSnapshot>
}
