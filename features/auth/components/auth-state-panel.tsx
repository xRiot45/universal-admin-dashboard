"use client"

import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

type AuthStateTone = "neutral" | "success" | "warning" | "destructive"

interface AuthStatePanelProps {
  icon: LucideIcon
  title: string
  description: string
  tone?: AuthStateTone
  children?: ReactNode
  className?: string
}

const TONE_CLASSES: Record<AuthStateTone, string> = {
  neutral: "border-border/70 bg-muted/20",
  success: "border-success/25 bg-success/5",
  warning: "border-warning/25 bg-warning/5",
  destructive: "border-destructive/25 bg-destructive/5",
}

const ICON_CLASSES: Record<AuthStateTone, string> = {
  neutral: "text-muted-foreground",
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
}

export function AuthStatePanel({
  icon: Icon,
  title,
  description,
  tone = "neutral",
  children,
  className,
}: AuthStatePanelProps) {
  return (
    <section
      role={tone === "destructive" ? "alert" : "status"}
      className={cn("rounded-xl border p-5", TONE_CLASSES[tone], className)}
    >
      <span
        className={cn(
          "grid size-9 place-items-center rounded-lg border border-border/60 bg-background",
          ICON_CLASSES[tone]
        )}
      >
        <Icon aria-hidden="true" className="size-4" />
      </span>
      <h2 className="mt-4 text-base font-medium tracking-[-0.02em]">{title}</h2>
      <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
        {description}
      </p>
      {children ? <div className="mt-5">{children}</div> : null}
    </section>
  )
}
