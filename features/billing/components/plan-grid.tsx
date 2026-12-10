"use client"

import * as React from "react"
import { CheckIcon, SparklesIcon } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type {
  BillingPlan,
  BillingSnapshot,
} from "@/features/billing/types/billing.types"
import { USD } from "@/features/billing/utils/billing-format"
import { cn } from "@/lib/utils"

export function PlanGrid({ snapshot }: { snapshot: BillingSnapshot }) {
  const [selectedPlan, setSelectedPlan] = React.useState<BillingPlan | null>(
    null
  )

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-3">
        {snapshot.plans.map((plan) => {
          const current = plan.id === snapshot.subscription.planId

          return (
            <div
              key={plan.id}
              className={cn(
                "flex flex-col rounded-xl border bg-card p-4",
                current ? "border-primary/40" : "border-border/70"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold">{plan.name}</h2>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    {plan.description}
                  </p>
                </div>
                {current ? (
                  <Badge
                    variant="success"
                    className="h-5 rounded-md px-1.5 text-[10px] font-normal"
                  >
                    Current
                  </Badge>
                ) : null}
              </div>

              <p className="mt-4">
                <span className="text-2xl font-semibold tracking-[-0.03em] tabular-nums">
                  {USD.format(plan.monthlyPrice)}
                </span>
                <span className="text-xs text-muted-foreground">/month</span>
                <span className="mt-1 block text-[10px] text-muted-foreground">
                  or {USD.format(plan.yearlyPrice)}/year
                </span>
              </p>

              <ul className="mt-4 flex-1 space-y-2 text-xs">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <CheckIcon
                      aria-hidden="true"
                      className="mt-0.5 size-3.5 shrink-0 text-success"
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                variant={current ? "secondary" : "outline"}
                className="mt-5 h-11 sm:h-[var(--control-height)]"
                disabled={current}
                onClick={() => setSelectedPlan(plan)}
              >
                {current ? "Current plan" : "Request plan change"}
              </Button>
            </div>
          )
        })}
      </div>

      <PlanChangeDialog
        plan={selectedPlan}
        currentPlan={snapshot.currentPlan}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedPlan(null)
          }
        }}
      />
    </>
  )
}

function PlanChangeDialog({
  plan,
  currentPlan,
  onOpenChange,
}: {
  plan: BillingPlan | null
  currentPlan: BillingPlan
  onOpenChange: (open: boolean) => void
}) {
  function requestChange() {
    toast.success("Demo only. No billing change was made.")
    onOpenChange(false)
  }

  return (
    <Dialog open={Boolean(plan)} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {plan ? `Move to ${plan.name}` : "Plan change"}
          </DialogTitle>
          <DialogDescription>
            Compare the current plan with the requested plan. No payment or
            subscription mutation happens in this demo.
          </DialogDescription>
        </DialogHeader>

        {plan ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <PlanSummary plan={currentPlan} label="Current" />
            <PlanSummary plan={plan} label="Requested" />
          </div>
        ) : null}

        <p className="flex items-start gap-2 rounded-lg border border-info/25 bg-info/5 px-3 py-2 text-xs leading-5 text-info">
          <SparklesIcon
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0"
          />
          Plan changes are not applied in this demo. A real billing provider
          would handle proration and payment.
        </p>

        <DialogFooter>
          <Button
            variant="outline"
            className="h-11 sm:h-[var(--control-height)]"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            className="h-11 sm:h-[var(--control-height)]"
            onClick={requestChange}
          >
            Request plan change
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function PlanSummary({ plan, label }: { plan: BillingPlan; label: string }) {
  return (
    <div className="rounded-lg border border-border/70 bg-muted/20 p-3">
      <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold">{plan.name}</p>
      <p className="mt-1 text-xs text-muted-foreground">
        {USD.format(plan.monthlyPrice)}/month · {plan.limits.seats} seats
      </p>
      <ul className="mt-2 space-y-1 text-[11px] text-muted-foreground">
        {plan.features.slice(0, 3).map((feature) => (
          <li key={feature}>· {feature}</li>
        ))}
      </ul>
    </div>
  )
}
