import type { DashboardProgressItem } from "@/features/dashboard/types/dashboard.types"

export function ProgressList({ items }: { items: DashboardProgressItem[] }) {
  return (
    <ul className="flex flex-1 flex-col justify-center space-y-4 px-4 py-1 sm:px-5">
      {items.map((item) => {
        const value = Math.min(Math.max(item.value, 0), item.max)
        const percent = item.max > 0 ? (value / item.max) * 100 : 0

        return (
          <li key={item.id}>
            <div className="flex items-baseline justify-between gap-3">
              <p className="truncate text-xs font-medium">{item.label}</p>
              <p className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
                {Math.round(value)} / {item.max}
              </p>
            </div>
            <div
              role="progressbar"
              aria-label={item.label}
              aria-valuemin={0}
              aria-valuemax={item.max}
              aria-valuenow={value}
              className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"
            >
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-200 ease-[var(--ease-out)] motion-reduce:transition-none"
                style={{ width: `${percent}%` }}
              />
            </div>
            {item.detail ? (
              <p className="mt-1 text-[10px] text-muted-foreground">
                {item.detail}
              </p>
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}
