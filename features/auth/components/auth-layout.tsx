"use client"

import type { ReactNode } from "react"

import { BrandMark } from "@/components/navigation/brand-mark"
import { Badge } from "@/components/ui/badge"
import { DemoAccountList } from "@/features/auth/components/demo-account-list"
import { cn } from "@/lib/utils"

interface AuthLayoutProps {
  title: string
  description: string
  children: ReactNode
  brandContent?: ReactNode
  footer?: ReactNode
  className?: string
}

export function AuthLayout({
  title,
  description,
  children,
  brandContent,
  footer,
  className,
}: AuthLayoutProps) {
  return (
    <div
      className={cn(
        "min-h-svh bg-background lg:grid lg:grid-cols-[1.08fr_0.92fr]",
        className
      )}
    >
      <aside className="shell-scroll hidden min-h-svh flex-col overflow-y-auto border-r border-border/60 bg-muted/30 px-10 py-8 lg:flex xl:px-14 xl:py-10">
        <div className="flex items-center gap-3">
          <BrandMark className="size-9 rounded-[10px]" />
          <span>
            <span className="block text-[13px] font-semibold tracking-[-0.01em]">
              Universal Admin
            </span>
            <span className="block text-[11px] text-muted-foreground">
              Demo workspace
            </span>
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-center py-12">
          <p className="max-w-[32rem] text-[clamp(2.5rem,4.4vw,4.25rem)] leading-[0.94] font-medium tracking-[-0.06em] text-balance">
            Five roles. <br />
            One workspace.
          </p>
          <p className="mt-5 max-w-[28rem] text-sm leading-6 text-muted-foreground">
            Sign in with a demo account to preview navigation, actions, and
            module access for each role.
          </p>
        </div>

        <div className="max-w-[34rem]">
          {brandContent ?? <DemoAccountList />}
        </div>

        <p className="mt-6 max-w-[28rem] text-[11px] leading-4 text-muted-foreground">
          Local demo. No email is sent and no production data is used.
        </p>
      </aside>

      <main className="flex min-h-svh flex-col">
        <div className="flex items-center justify-between border-b border-border/60 px-5 py-4 lg:hidden">
          <div className="flex items-center gap-2.5">
            <BrandMark className="size-8 rounded-[9px]" />
            <span className="text-[13px] font-semibold tracking-[-0.01em]">
              Universal Admin
            </span>
          </div>
          <Badge
            variant="outline"
            className="h-5 rounded-md px-1.5 text-[10px] font-normal text-muted-foreground"
          >
            Demo
          </Badge>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8 lg:px-12 lg:py-12">
          <div className="w-full max-w-md motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-1">
            <header>
              <h1 className="text-3xl font-medium tracking-[-0.04em] text-balance sm:text-[2.125rem]">
                {title}
              </h1>
              <p className="mt-2.5 max-w-sm text-sm leading-6 text-muted-foreground">
                {description}
              </p>
            </header>

            <div className="mt-7">{children}</div>

            {footer ? <div className="mt-7">{footer}</div> : null}
          </div>
        </div>

        <p className="px-5 pb-6 text-center text-[11px] leading-4 text-muted-foreground lg:hidden">
          Local demo. No email is sent and no production data is used.
        </p>
      </main>
    </div>
  )
}
