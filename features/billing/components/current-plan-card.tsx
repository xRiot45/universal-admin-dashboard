"use client"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type {
  BillingSnapshot,
  PaymentMethod,
} from "@/features/billing/types/billing.types"
import {
  formatBillingDateTime,
  USD,
  paymentMethodLabel,
} from "@/features/billing/utils/billing-format"

export function CurrentPlanCard({ snapshot }: { snapshot: BillingSnapshot }) {
  const defaultMethod = snapshot.paymentMethods.find(
    (method) => method.isDefault
  )

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle>Current plan</CardTitle>
            <CardDescription>
              {snapshot.subscription.status === "active"
                ? "Active subscription"
                : snapshot.subscription.status}
            </CardDescription>
          </div>
          <Badge
            variant="success"
            className="h-5.5 rounded-md px-1.5 text-[10px] font-normal capitalize"
          >
            {snapshot.subscription.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-2xl font-semibold tracking-[-0.03em]">
              {snapshot.currentPlan.name}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {snapshot.currentPlan.description}
            </p>
          </div>
          <p className="text-right">
            <span className="text-2xl font-semibold tabular-nums">
              {USD.format(snapshot.currentPlan.monthlyPrice)}
            </span>
            <span className="text-xs text-muted-foreground">/month</span>
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-3 rounded-lg border border-border/60 bg-muted/20 p-3 text-xs">
          <div>
            <dt className="text-muted-foreground">Renews</dt>
            <dd className="mt-0.5 font-medium">
              {formatBillingDateTime(snapshot.subscription.renewsAt)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Seats</dt>
            <dd className="mt-0.5 font-medium tabular-nums">
              {snapshot.subscription.seatsUsed} /{" "}
              {snapshot.subscription.seatsIncluded}
            </dd>
          </div>
          <div className="col-span-2">
            <dt className="text-muted-foreground">Payment method</dt>
            <dd className="mt-0.5 font-medium">
              {defaultMethod
                ? paymentMethodLabel(defaultMethod)
                : "No payment method"}
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  )
}

export function PaymentMethodSummary({
  method,
}: {
  method: PaymentMethod | undefined
}) {
  if (!method) {
    return <p className="text-xs text-muted-foreground">No default method.</p>
  }

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-border/60 px-3 py-2.5">
      <span className="text-xs font-medium">{paymentMethodLabel(method)}</span>
      <Badge
        variant="outline"
        className="h-5 rounded-md px-1.5 text-[10px] font-normal"
      >
        Default
      </Badge>
    </div>
  )
}
