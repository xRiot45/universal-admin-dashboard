import { describe, expect, it } from "vitest"

import {
  formatUsageValue,
  INVOICE_STATUS_META,
  paymentMethodLabel,
  usagePercent,
} from "@/features/billing/utils/billing-format"
import type { PaymentMethod } from "@/features/billing/types/billing.types"

const METHOD: PaymentMethod = {
  id: "pm_0001",
  brand: "visa",
  last4: "4242",
  expiryMonth: 8,
  expiryYear: 2028,
  isDefault: true,
}

describe("billing formatting", () => {
  it("formats usage and masked methods", () => {
    expect(
      usagePercent({
        id: "s",
        label: "Seats",
        used: 5,
        limit: 20,
        unit: "seats",
      })
    ).toBe(25)
    expect(
      formatUsageValue({
        id: "c",
        label: "API",
        used: 1200,
        limit: 5000,
        unit: "calls",
      })
    ).toBe("1,200 calls")
    expect(paymentMethodLabel(METHOD)).toBe("Visa ending 4242")
  })

  it("maps invoice statuses", () => {
    expect(INVOICE_STATUS_META.paid.label).toBe("Paid")
    expect(INVOICE_STATUS_META.past_due.label).toBe("Past due")
  })
})
