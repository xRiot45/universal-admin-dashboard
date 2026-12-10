"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import { CreditCardIcon } from "lucide-react"

import { EmptyState } from "@/components/feedback/empty-state"
import { ErrorState } from "@/components/feedback/error-state"
import { PageHeader } from "@/components/layout/page-header"
import { Skeleton } from "@/components/ui/skeleton"
import { useBilling } from "@/features/billing/hooks/use-billing"
import {
  BillingTabs,
  BillingTabsSkeleton,
  parseBillingTab,
} from "@/features/billing/components/billing-tabs"
import { BillingOverview } from "@/features/billing/components/billing-overview"
import { InvoiceList } from "@/features/billing/components/invoice-list"
import { PaymentMethods } from "@/features/billing/components/payment-methods"
import { PlanGrid } from "@/features/billing/components/plan-grid"

export function BillingPage() {
  const searchParams = useSearchParams()
  const tab = parseBillingTab(searchParams.get("tab"))
  const billing = useBilling()

  return (
    <div className="space-y-6">
      <PageHeader
        title="Billing"
        description="Plans, usage, invoices, and masked payment methods. Payment actions stay simulated."
      />

      <BillingTabs active={tab} />

      {billing.isLoading ? (
        <div className="space-y-4">
          <BillingTabsSkeleton />
          <div className="grid gap-4 xl:grid-cols-2">
            <Skeleton className="h-64 rounded-xl" />
            <Skeleton className="h-64 rounded-xl" />
          </div>
        </div>
      ) : billing.error ? (
        <ErrorState
          title="Billing could not load"
          description={billing.error.message}
          onRetry={billing.retry}
          headingLevel="h2"
        />
      ) : !billing.snapshot ? (
        <EmptyState
          icon={CreditCardIcon}
          title="No billing data"
          description="The billing fixture is not available for this preview state."
        />
      ) : tab === "plans" ? (
        <PlanGrid snapshot={billing.snapshot} />
      ) : tab === "invoices" ? (
        billing.snapshot.invoices.length > 0 ? (
          <InvoiceList invoices={billing.snapshot.invoices} />
        ) : (
          <EmptyState
            icon={CreditCardIcon}
            title="No invoices yet"
            description="Invoice snapshots will appear after the first billing cycle."
          />
        )
      ) : tab === "payment-methods" ? (
        <PaymentMethods methods={billing.snapshot.paymentMethods} />
      ) : (
        <BillingOverview snapshot={billing.snapshot} />
      )}
    </div>
  )
}
