"use client"

import { ArrowDownRightIcon, ArrowUpRightIcon, MinusIcon } from "lucide-react"

import { cn } from "@/lib/utils"

interface MetricCardProps {
  label: string
  value: string
  change?: number | null
  changeLabel?: string
  goodDirection?: "up" | "down" | "neutral"
  emphasis?: "primary" | "secondary"
  className?: string
}

function getTrendTone(
  change: number | null | undefined,
  goodDirection: MetricCardProps["goodDirection"]
) {
  if (change === null || change === undefined || change === 0) {
    return "neutral" as const
  }

  if (goodDirection === "neutral" || !goodDirection) {
    return "neutral" as const
  }

  const positive = goodDirection === "up" ? change > 0 : change < 0

  return positive ? ("positive" as const) : ("negative" as const)
}

export function MetricCard({
  label,
  value,
  change,
  changeLabel,
  goodDirection = "neutral",
  emphasis = "secondary",
  className,
}: MetricCardProps) {
  const tone = getTrendTone(change, goodDirection)
  const primary = emphasis === "primary"
  const changeText =
    change === null || change === undefined
      ? "No prior data"
      : `${change > 0 ? "+" : ""}${change.toFixed(1)}%`
  const Icon =
    change === null || change === undefined || change === 0
      ? MinusIcon
      : change > 0
        ? ArrowUpRightIcon
        : ArrowDownRightIcon

  return (
    <div className={cn("min-w-0", className)}>
      <p
        className={cn(
          "truncate text-[11px] font-medium",
          primary ? "text-primary-foreground/65" : "text-muted-foreground"
        )}
      >
        {label}
      </p>
      <p
        className={cn(
          "font-heading font-medium tracking-[-0.055em] tabular-nums",
          primary
            ? "mt-3 text-[clamp(2.25rem,5vw,3.5rem)] leading-none text-primary-foreground"
            : "mt-1 text-2xl leading-none text-foreground"
        )}
      >
        {value}
      </p>
      <div
        className={cn(
          "mt-3 flex flex-wrap items-center gap-1.5 text-[11px]",
          primary
            ? "text-primary-foreground/70"
            : tone === "positive"
              ? "text-success"
              : tone === "negative"
                ? "text-destructive"
                : "text-muted-foreground"
        )}
      >
        <Icon aria-hidden="true" className="size-3.5 shrink-0" />
        <span className="font-medium">{changeText}</span>
        {changeLabel ? (
          <span
            className={cn(
              "font-normal",
              primary ? "text-primary-foreground/55" : "text-muted-foreground"
            )}
          >
            {changeLabel}
          </span>
        ) : null}
      </div>
    </div>
  )
}
