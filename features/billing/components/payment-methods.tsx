"use client"

import * as React from "react"
import { CreditCardIcon, PlusIcon, ShieldCheckIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { PaymentMethod } from "@/features/billing/types/billing.types"

const BRAND_LABEL: Record<PaymentMethod["brand"], string> = {
  visa: "Visa",
  mastercard: "Mastercard",
}

export function PaymentMethods({ methods }: { methods: PaymentMethod[] }) {
  const [addOpen, setAddOpen] = React.useState(false)

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-3">
          <div>
            <CardTitle>Payment methods</CardTitle>
            <CardDescription>
              Masked cards only. No card data is collected or stored.
            </CardDescription>
          </div>
          <Button
            variant="outline"
            className="h-11 shrink-0 sm:h-[var(--control-height)]"
            onClick={() => setAddOpen(true)}
          >
            <PlusIcon aria-hidden="true" />
            Add
          </Button>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {methods.map((method) => (
            <div
              key={method.id}
              className="rounded-lg border border-border/70 bg-muted/20 p-3"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-9 place-items-center rounded-md bg-background text-muted-foreground">
                  <CreditCardIcon aria-hidden="true" className="size-4" />
                </span>
                {method.isDefault ? (
                  <Badge
                    variant="success"
                    className="h-5 rounded-md px-1.5 text-[10px] font-normal"
                  >
                    Default
                  </Badge>
                ) : null}
              </div>
              <p className="mt-3 text-sm font-medium">
                {BRAND_LABEL[method.brand]} •••• {method.last4}
              </p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">
                Expires {String(method.expiryMonth).padStart(2, "0")}/
                {method.expiryYear}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add payment method</DialogTitle>
            <DialogDescription>
              Payment methods arrive with a real billing provider.
            </DialogDescription>
          </DialogHeader>
          <p className="flex items-start gap-2 rounded-lg border border-info/25 bg-info/5 px-3 py-2 text-xs leading-5 text-info">
            <ShieldCheckIcon
              aria-hidden="true"
              className="mt-0.5 size-3.5 shrink-0"
            />
            No card data is collected in this demo. A real provider would own
            card capture, tokenization, and verification.
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              className="h-11 sm:h-[var(--control-height)]"
              onClick={() => setAddOpen(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
