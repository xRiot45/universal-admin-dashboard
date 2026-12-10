export type BillingCycle = "monthly" | "yearly"

export type SubscriptionStatus = "active" | "trialing" | "past_due" | "canceled"

export type InvoiceStatus = "paid" | "open" | "past_due" | "void"

export interface BillingPlan {
  id: string
  name: string
  description: string
  monthlyPrice: number
  yearlyPrice: number
  features: string[]
  limits: {
    seats: number
    storageGb: number
    apiCalls: number
  }
}

export interface Subscription {
  planId: string
  status: SubscriptionStatus
  cycle: BillingCycle
  renewsAt: string
  seatsUsed: number
  seatsIncluded: number
}

export interface InvoiceLine {
  label: string
  amount: number
}

export interface Invoice {
  id: string
  number: string
  issuedAt: string
  dueAt: string
  status: InvoiceStatus
  amount: number
  currency: "USD"
  planName: string
  periodStart: string
  periodEnd: string
  lineItems: InvoiceLine[]
}

export interface PaymentMethod {
  id: string
  brand: "visa" | "mastercard"
  last4: string
  expiryMonth: number
  expiryYear: number
  isDefault: boolean
}

export interface UsageMetric {
  id: string
  label: string
  used: number
  limit: number
  unit: "seats" | "gb" | "calls" | "projects"
}

export interface BillingSnapshot {
  plans: BillingPlan[]
  subscription: Subscription
  currentPlan: BillingPlan
  invoices: Invoice[]
  paymentMethods: PaymentMethod[]
  usage: UsageMetric[]
}
