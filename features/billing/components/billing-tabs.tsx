"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"

import { cn } from "@/lib/utils"

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "plans", label: "Plans" },
  { id: "invoices", label: "Invoices" },
  { id: "payment-methods", label: "Payment methods" },
] as const

export type BillingTab = (typeof TABS)[number]["id"]

export function parseBillingTab(value: string | null): BillingTab {
  return TABS.some((tab) => tab.id === value)
    ? (value as BillingTab)
    : "overview"
}

export function BillingTabs({ active }: { active: BillingTab }) {
  const searchParams = useSearchParams()
  const params = new URLSearchParams(searchParams.toString())
  params.delete("state")

  return (
    <nav
      aria-label="Billing sections"
      className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
    >
      <div className="flex min-w-max gap-1 rounded-lg border border-border/70 bg-muted/30 p-1">
        {TABS.map((tab) => {
          const next = new URLSearchParams(params)
          next.set("tab", tab.id)

          return (
            <Link
              key={tab.id}
              href={`/billing?${next.toString()}`}
              aria-current={active === tab.id ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium transition-colors",
                active === tab.id
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

export function BillingTabsSkeleton() {
  return (
    <div className="h-12 w-full max-w-xl animate-pulse rounded-lg bg-muted" />
  )
}
