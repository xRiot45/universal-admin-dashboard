"use client"

import * as React from "react"
import { EyeIcon } from "lucide-react"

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
import type { Invoice } from "@/features/billing/types/billing.types"
import {
  formatBillingDate,
  INVOICE_STATUS_META,
  USD,
} from "@/features/billing/utils/billing-format"

export function InvoiceList({ invoices }: { invoices: Invoice[] }) {
  const [selected, setSelected] = React.useState<Invoice | null>(null)

  return (
    <>
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Invoices</CardTitle>
          <CardDescription>
            Mock billing history. No invoice is sent or charged.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <div className="hidden md:block">
            <table className="w-full text-sm">
              <caption className="sr-only">Billing invoices</caption>
              <thead>
                <tr className="border-b border-border/70 text-left text-xs text-muted-foreground">
                  <th className="px-4 py-2 font-medium">Invoice</th>
                  <th className="px-4 py-2 font-medium">Period</th>
                  <th className="px-4 py-2 font-medium">Issued</th>
                  <th className="px-4 py-2 font-medium">Status</th>
                  <th className="px-4 py-2 text-right font-medium">Amount</th>
                  <th className="px-4 py-2 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((invoice) => (
                  <tr
                    key={invoice.id}
                    className="border-b border-border/50 last:border-0"
                  >
                    <td className="px-4 py-3 font-mono text-[11px]">
                      {invoice.number}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {invoice.periodStart} to {invoice.periodEnd}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {formatBillingDate(invoice.issuedAt)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={INVOICE_STATUS_META[invoice.status].variant}
                        className="h-5.5 rounded-md px-1.5 text-[10px] font-normal"
                      >
                        {INVOICE_STATUS_META[invoice.status].label}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right text-xs font-medium tabular-nums">
                      {USD.format(invoice.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`View invoice ${invoice.number}`}
                          onClick={() => setSelected(invoice)}
                        >
                          <EyeIcon aria-hidden="true" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="divide-y divide-border/60 md:hidden">
            {invoices.map((invoice) => (
              <li key={invoice.id} className="px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs">{invoice.number}</p>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {formatBillingDate(invoice.issuedAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium tabular-nums">
                      {USD.format(invoice.amount)}
                    </p>
                    <Badge
                      variant={INVOICE_STATUS_META[invoice.status].variant}
                      className="mt-1 h-5 rounded-md px-1.5 text-[10px] font-normal"
                    >
                      {INVOICE_STATUS_META[invoice.status].label}
                    </Badge>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2 h-11"
                  onClick={() => setSelected(invoice)}
                >
                  View invoice
                </Button>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <InvoiceDetailDialog
        invoice={selected}
        onOpenChange={(open) => {
          if (!open) {
            setSelected(null)
          }
        }}
      />
    </>
  )
}

function InvoiceDetailDialog({
  invoice,
  onOpenChange,
}: {
  invoice: Invoice | null
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={Boolean(invoice)} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{invoice?.number}</DialogTitle>
          <DialogDescription>
            Invoice snapshot from the mock billing fixture.
          </DialogDescription>
        </DialogHeader>
        {invoice ? (
          <div className="space-y-4">
            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-muted-foreground">Issued</dt>
                <dd className="mt-0.5 font-medium">
                  {formatBillingDate(invoice.issuedAt)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Due</dt>
                <dd className="mt-0.5 font-medium">
                  {formatBillingDate(invoice.dueAt)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Status</dt>
                <dd className="mt-0.5">
                  {INVOICE_STATUS_META[invoice.status].label}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Plan</dt>
                <dd className="mt-0.5 font-medium">{invoice.planName}</dd>
              </div>
            </dl>
            <div className="rounded-lg border border-border/70">
              {invoice.lineItems.map((line) => (
                <div
                  key={line.label}
                  className="flex items-center justify-between border-b border-border/50 px-3 py-2 text-xs last:border-0"
                >
                  <span>{line.label}</span>
                  <span className="tabular-nums">
                    {USD.format(line.amount)}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between bg-muted/30 px-3 py-2 text-sm font-semibold">
                <span>Total</span>
                <span className="tabular-nums">
                  {USD.format(invoice.amount)}
                </span>
              </div>
            </div>
          </div>
        ) : null}
        <DialogFooter>
          <Button
            variant="outline"
            className="h-11 sm:h-[var(--control-height)]"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
