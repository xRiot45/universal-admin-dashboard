import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export function WidgetEmptyState({
  title,
  description,
  icon: Icon,
  className,
}: {
  title: string
  description?: string
  icon?: LucideIcon
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex min-h-36 flex-col items-center justify-center gap-1.5 px-4 py-6 text-center",
        className
      )}
    >
      {Icon ? (
        <Icon
          aria-hidden="true"
          className="mb-1 size-4 text-muted-foreground"
        />
      ) : null}
      <p className="text-xs font-medium text-foreground">{title}</p>
      {description ? (
        <p className="max-w-64 text-[11px] leading-4 text-muted-foreground">
          {description}
        </p>
      ) : null}
    </div>
  )
}
