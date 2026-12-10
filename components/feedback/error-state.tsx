"use client"

import { AlertCircleIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface ErrorStateProps {
  title?: string
  description?: string
  onRetry?: () => void
  className?: string
  headingLevel?: "h1" | "h2"
}

export function ErrorState({
  title = "Something went wrong",
  description = "This view could not load. Try again, or return to the dashboard.",
  onRetry,
  className,
  headingLevel = "h1",
}: ErrorStateProps) {
  const Heading = headingLevel

  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-destructive/20 bg-destructive/5 px-6 py-10 text-center sm:py-14",
        className
      )}
    >
      <div className="grid size-12 place-items-center rounded-2xl bg-destructive/10 text-destructive ring-1 ring-destructive/15">
        <AlertCircleIcon
          aria-hidden="true"
          className="size-5"
          strokeWidth={1.8}
        />
      </div>
      <Heading className="mt-4 text-base font-semibold tracking-[-0.01em] text-foreground">
        {title}
      </Heading>
      <p className="mt-1.5 max-w-md text-sm leading-6 text-muted-foreground">
        {description}
      </p>
      {onRetry ? (
        <Button className="mt-5 h-11" variant="outline" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  )
}
