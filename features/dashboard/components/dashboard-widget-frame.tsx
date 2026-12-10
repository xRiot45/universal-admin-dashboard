import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

export function DashboardWidgetFrame({
  title,
  description,
  children,
  className,
}: {
  title: string
  description?: string
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        "flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-border/70 bg-card text-card-foreground",
        className
      )}
    >
      <header className="px-4 pt-4 sm:px-5 sm:pt-5">
        <h2 className="text-sm font-semibold tracking-[-0.01em]">{title}</h2>
        {description ? (
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {description}
          </p>
        ) : null}
      </header>
      <div className="min-h-0 flex-1 pt-1">{children}</div>
    </section>
  )
}
