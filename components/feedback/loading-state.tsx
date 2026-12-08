import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

interface LoadingStateProps {
  label?: string
  rows?: number
  className?: string
}

export function LoadingState({
  label = "Loading content",
  rows = 3,
  className,
}: LoadingStateProps) {
  const safeRows = Math.min(Math.max(rows, 1), 8)

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("space-y-6", className)}
    >
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="space-y-2.5">
        <Skeleton className="h-7 w-44" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div
        aria-hidden="true"
        className="space-y-3 rounded-xl border border-border/70 bg-card/40 p-4"
      >
        {Array.from({ length: safeRows }, (_, index) => (
          <Skeleton
            key={index}
            className={cn("h-11 w-full", index === 0 && "h-8")}
          />
        ))}
      </div>
    </div>
  )
}
