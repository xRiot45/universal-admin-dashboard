import type {
  BillingPlan,
  BillingSnapshot,
  Invoice,
} from "@/features/billing/types/billing.types"

import { fixtureId, fixtureTimestamp } from "./shared"

const PLANS: BillingPlan[] = [
  {
    id: "starter",
    name: "Starter",
    description: "A small workspace finding its operating rhythm.",
    monthlyPrice: 29,
    yearlyPrice: 290,
    features: [
      "Up to 5 seats",
      "25 GB storage",
      "Core dashboard widgets",
      "Email support",
    ],
    limits: { seats: 5, storageGb: 25, apiCalls: 100_000 },
  },
  {
    id: "growth",
    name: "Growth",
    description: "A growing team with shared reporting and support.",
    monthlyPrice: 99,
    yearlyPrice: 990,
    features: [
      "Up to 20 seats",
      "100 GB storage",
      "Advanced reports and exports",
      "Support queue and audit logs",
    ],
    limits: { seats: 20, storageGb: 100, apiCalls: 1_000_000 },
  },
  {
    id: "scale",
    name: "Scale",
    description: "A larger operation with higher limits and controls.",
    monthlyPrice: 299,
    yearlyPrice: 2_990,
    features: [
      "Up to 75 seats",
      "500 GB storage",
      "Priority support",
      "Custom role coverage",
    ],
    limits: { seats: 75, storageGb: 500, apiCalls: 10_000_000 },
  },
]

const INVOICES: Invoice[] = Array.from({ length: 8 }, (_, index) => {
  const month = 12 - index
  const year = month > 0 ? 2026 : 2025
  const normalizedMonth = month > 0 ? month : 12 + month
  const issueMonth = String(normalizedMonth).padStart(2, "0")
  const statuses = [
    "open",
    "paid",
    "paid",
    "paid",
    "paid",
    "paid",
    "past_due",
    "paid",
  ] as const

  return {
    id: fixtureId("inv", index + 1),
    number: `INV-2026-${String(8 - index).padStart(4, "0")}`,
    issuedAt: `${year}-${issueMonth}-01`,
    dueAt: `${year}-${issueMonth}-15`,
    status: statuses[index]!,
    amount: 139,
    currency: "USD",
    planName: "Growth",
    periodStart: `${year}-${issueMonth}-01`,
    periodEnd: `${year}-${issueMonth}-28`,
    lineItems: [
      { label: "Growth plan", amount: 99 },
      { label: "Additional seats", amount: 40 },
    ],
  }
})

export function createBillingFixture(): BillingSnapshot {
  const currentPlan = PLANS.find((plan) => plan.id === "growth") ?? PLANS[1]!

  return {
    plans: PLANS,
    subscription: {
      planId: currentPlan.id,
      status: "active",
      cycle: "monthly",
      renewsAt: fixtureTimestamp(18 * 24 * 60),
      seatsUsed: 12,
      seatsIncluded: 20,
    },
    currentPlan,
    invoices: INVOICES,
    paymentMethods: [
      {
        id: "pm_0001",
        brand: "visa",
        last4: "4242",
        expiryMonth: 8,
        expiryYear: 2028,
        isDefault: true,
      },
      {
        id: "pm_0002",
        brand: "mastercard",
        last4: "4444",
        expiryMonth: 3,
        expiryYear: 2029,
        isDefault: false,
      },
    ],
    usage: [
      { id: "seats", label: "Seats", used: 12, limit: 20, unit: "seats" },
      { id: "storage", label: "Storage", used: 64, limit: 100, unit: "gb" },
      {
        id: "api",
        label: "API calls",
        used: 620_000,
        limit: 1_000_000,
        unit: "calls",
      },
      {
        id: "projects",
        label: "Projects",
        used: 8,
        limit: 20,
        unit: "projects",
      },
    ],
  }
}
