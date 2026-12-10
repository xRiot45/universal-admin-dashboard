import { describe, expect, it } from "vitest"

import { createCoreServices } from "../../helpers/core-services"

describe("billing", () => {
  it("returns the deterministic billing snapshot", async () => {
    const { billingService } = createCoreServices()
    const snapshot = await billingService.getSnapshot()

    expect(snapshot.plans).toHaveLength(3)
    expect(snapshot.currentPlan.id).toBe("growth")
    expect(snapshot.subscription.status).toBe("active")
    expect(snapshot.invoices).toHaveLength(8)
    expect(snapshot.paymentMethods).toHaveLength(2)
    expect(snapshot.usage).toHaveLength(4)
    expect(snapshot.paymentMethods[0]?.last4).toBe("4242")
  })

  it("is read-only and stable across calls", async () => {
    const { billingService } = createCoreServices()
    const first = await billingService.getSnapshot()
    const second = await billingService.getSnapshot()

    expect(first).toEqual(second)
  })
})
