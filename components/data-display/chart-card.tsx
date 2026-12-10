"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

interface ChartCardProps {
  title: string
  description?: string
  summary: string
  children: React.ReactNode
  className?: string
}

export function ChartCard({
  title,
  description,
  summary,
  children,
  className,
}: ChartCardProps) {
  const id = React.useId()

  return (
    <section
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-summary`}
      className={cn(
        "flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-border/70 bg-card text-card-foreground",
        className
      )}
    >
      <header className="px-4 pt-4 sm:px-5 sm:pt-5">
        <h2
          id={`${id}-title`}
          className="text-sm font-semibold tracking-[-0.01em]"
        >
          {title}
        </h2>
        {description ? (
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {description}
          </p>
        ) : null}
      </header>
      <p id={`${id}-summary`} className="sr-only">
        {summary}
      </p>
      <div className="flex min-h-0 flex-1 flex-col justify-center px-2 pt-2 pb-2 sm:px-3 sm:pb-3">
        {children}
      </div>
    </section>
  )
}
