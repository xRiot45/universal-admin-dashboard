"use client"

import * as React from "react"

import { Badge } from "@/components/ui/badge"
import type { DemoAccount } from "@/infrastructure/mock/accounts/demo-accounts"
import {
  DEMO_ACCOUNTS,
  DEMO_PASSWORD,
} from "@/infrastructure/mock/accounts/demo-accounts"
import type { RoleKey } from "@/features/roles"
import { cn } from "@/lib/utils"

const ROLE_LABELS: Record<RoleKey, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  manager: "Manager",
  staff: "Staff",
  viewer: "Viewer",
  auditor: "Auditor",
}

interface DemoAccountListProps {
  variant?: "panel" | "compact"
  onSelect?: (account: DemoAccount) => void
  className?: string
}

export function DemoAccountList({
  variant = "panel",
  onSelect,
  className,
}: DemoAccountListProps) {
  if (variant === "compact") {
    return (
      <div className={cn("space-y-2.5", className)}>
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] font-medium text-muted-foreground">
            Fill with a demo account
          </p>
          <span className="font-mono text-[10px] text-muted-foreground">
            {DEMO_PASSWORD}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {DEMO_ACCOUNTS.map((account) => {
            const content = (
              <>
                <span className="min-w-0">
                  <span className="block truncate text-xs font-medium">
                    {account.name.split(" ")[0]}
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">
                    {ROLE_LABELS[account.roleKey]}
                  </span>
                </span>
              </>
            )

            if (!onSelect) {
              return (
                <div
                  key={account.id}
                  className="min-h-11 rounded-md border border-border/70 px-2.5 py-2"
                >
                  {content}
                </div>
              )
            }

            return (
              <button
                key={account.id}
                type="button"
                onClick={() => onSelect(account)}
                className="min-h-11 rounded-md border border-border/70 bg-background px-2.5 py-2 text-left transition-[background-color,border-color,transform] duration-150 ease-[var(--ease-out)] outline-none hover:border-border hover:bg-muted/50 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px"
              >
                {content}
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div className={cn("space-y-0", className)}>
      <div className="flex items-end justify-between gap-3 border-b border-border/60 pb-2">
        <p className="text-[11px] font-medium text-muted-foreground">
          Demo accounts
        </p>
        <span className="font-mono text-[10px] tracking-[-0.01em] text-muted-foreground">
          Shared password {DEMO_PASSWORD}
        </span>
      </div>
      <ul>
        {DEMO_ACCOUNTS.map((account, index) => {
          const content = (
            <>
              <span className="mt-0.5 w-5 shrink-0 font-mono text-[10px] text-muted-foreground tabular-nums">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-[13px] font-medium">
                    {account.name}
                  </span>
                  <Badge
                    variant="outline"
                    className="h-5 rounded-md px-1.5 text-[10px] font-normal text-muted-foreground"
                  >
                    {ROLE_LABELS[account.roleKey]}
                  </Badge>
                </span>
                <span className="mt-1 block text-[11px] leading-4 text-muted-foreground">
                  {account.description}
                </span>
              </span>
            </>
          )

          if (!onSelect) {
            return (
              <li
                key={account.id}
                className="flex items-start gap-2.5 border-b border-border/60 py-2.5 last:border-b-0"
              >
                {content}
              </li>
            )
          }

          return (
            <li
              key={account.id}
              className="border-b border-border/60 last:border-b-0"
            >
              <button
                type="button"
                onClick={() => onSelect(account)}
                aria-label={`Use ${account.name} demo account`}
                className="group -mx-2 flex w-[calc(100%+1rem)] items-start gap-2.5 rounded-md px-2 py-2.5 text-left transition-[background-color,transform] duration-150 ease-[var(--ease-out)] outline-none hover:bg-background/70 focus-visible:bg-background/70 focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px"
              >
                {content}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
