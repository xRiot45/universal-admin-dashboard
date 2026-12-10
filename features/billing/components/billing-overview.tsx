"use client"

import Link from "next/link"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  CurrentPlanCard,
  PaymentMethodSummary,
} from "@/features/billing/components/current-plan-card"
import { UsageMeters } from "@/features/billing/components/usage-meters"
import type { BillingSnapshot } from "@/features/billing/types/billing.types"
import {
  formatBillingDate,
  INVOICE_STATUS_META,
  USD,
} from "@/features/billing/utils/billing-format"
import { buttonVariants } from "@/components/ui/button"

export function BillingOverview({ snapshot }: { snapshot: BillingSnapshot }) {
  const defaultMethod = snapshot.paymentMethods.find(
    (method) => method.isDefault
  )
  const recent = snapshot.invoices.slice(0, 3)

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="space-y-4">
        <CurrentPlanCard snapshot={snapshot} />

        <Card>
          <CardHeader>
            <CardTitle>Default payment</CardTitle>
            <CardDescription>Masked fixture card.</CardDescription>
          </CardHeader>
          <CardContent>
            <PaymentMethodSummary method={defaultMethod} />
          </CardContent>
        </Card>
      </div>

      <UsageMeters metrics={snapshot.usage} />

      <Card className="xl:col-span-2">
        <CardHeader className="flex flex-row items-start justify-between gap-3">
          <div>
            <CardTitle>Recent invoices</CardTitle>
            <CardDescription>Latest billing snapshots.</CardDescription>
          </div>
          <Link
            href="/billing?tab=invoices"
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "h-11 sm:h-[var(--control-height-sm)]",
            })}
          >
            View all
          </Link>
        </CardHeader>
        <CardContent className="divide-y divide-border/60 px-0 pb-0">
          {recent.length === 0 ? (
            <p className="px-4 pb-4 text-xs text-muted-foreground">
              No invoices are available.
            </p>
          ) : (
            recent.map((invoice) => (
              <div
                key={invoice.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div>
                  <p className="font-mono text-xs">{invoice.number}</p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">
                    Issued {formatBillingDate(invoice.issuedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-muted-foreground">
                    {INVOICE_STATUS_META[invoice.status].label}
                  </span>
                  <span className="text-sm font-medium tabular-nums">
                    {USD.format(invoice.amount)}
                  </span>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}
