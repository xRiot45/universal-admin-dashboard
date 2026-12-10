import type {
  InvoiceStatus,
  PaymentMethod,
  UsageMetric,
} from "../types/billing.types"

export const USD = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})

export const BILLING_DATE = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
})

export function formatBillingDate(value: string): string {
  return BILLING_DATE.format(new Date(`${value}T00:00:00.000Z`))
}

export function formatBillingDateTime(value: string): string {
  return BILLING_DATE.format(new Date(value))
}

export const INVOICE_STATUS_META: Record<
  InvoiceStatus,
  { label: string; variant: "success" | "info" | "warning" | "outline" }
> = {
  paid: { label: "Paid", variant: "success" },
  open: { label: "Open", variant: "info" },
  past_due: { label: "Past due", variant: "warning" },
  void: { label: "Void", variant: "outline" },
}

export function paymentMethodLabel(method: PaymentMethod): string {
  const brand = method.brand === "visa" ? "Visa" : "Mastercard"
  return `${brand} ending ${method.last4}`
}

export function usagePercent(metric: UsageMetric): number {
  if (metric.limit === 0) {
    return 0
  }

  return Math.min(100, Math.round((metric.used / metric.limit) * 100))
}

export function formatUsageValue(metric: UsageMetric): string {
  if (metric.unit === "gb") {
    return `${metric.used} GB`
  }

  if (metric.unit === "calls") {
    return `${new Intl.NumberFormat("en-US").format(metric.used)} calls`
  }

  return `${metric.used}`
}
