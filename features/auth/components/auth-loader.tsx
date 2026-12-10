import { LoaderCircleIcon } from "lucide-react"

import { BrandMark } from "@/components/navigation/brand-mark"

export function AuthLoader({
  label = "Checking your session",
}: {
  label?: string
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="grid min-h-svh place-items-center bg-background px-6"
    >
      <div className="flex flex-col items-center gap-5 text-center">
        <div className="flex items-center gap-3">
          <BrandMark className="size-9 rounded-[10px]" />
          <span className="font-heading text-sm font-semibold tracking-[-0.02em]">
            Universal Admin
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <LoaderCircleIcon
            aria-hidden="true"
            className="size-3.5 animate-spin motion-reduce:animate-none"
          />
          <span>{label}</span>
        </div>
      </div>
    </div>
  )
}
