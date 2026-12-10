import { Skeleton } from "@/components/ui/skeleton"

export function DashboardSkeleton({
  showHeader = true,
}: {
  showHeader?: boolean
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="space-y-6"
    >
      <span className="sr-only">Loading dashboard</span>
      <div aria-hidden="true" className="space-y-5">
        {showHeader ? (
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-2.5">
              <Skeleton className="h-7 w-48" />
              <Skeleton className="h-4 w-80 max-w-full" />
              <Skeleton className="h-3 w-64 max-w-full" />
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Skeleton className="h-[70px] w-full sm:w-56" />
              <Skeleton className="h-[70px] w-full sm:w-64" />
            </div>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <Skeleton className="h-56 rounded-xl xl:col-span-12" />
          <Skeleton className="h-80 rounded-xl xl:col-span-12" />
          <Skeleton className="h-72 rounded-xl xl:col-span-6" />
          <Skeleton className="h-72 rounded-xl xl:col-span-6" />
          <Skeleton className="h-64 rounded-xl xl:col-span-6" />
          <Skeleton className="h-64 rounded-xl xl:col-span-6" />
        </div>
      </div>
    </div>
  )
}
