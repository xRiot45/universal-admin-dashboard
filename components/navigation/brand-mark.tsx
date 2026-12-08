import { cn } from "@/lib/utils"

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative grid size-8 shrink-0 place-items-center overflow-hidden rounded-[9px] bg-primary text-primary-foreground shadow-[inset_0_1px_0_oklch(1_0_0/0.18)]",
        className
      )}
    >
      <span className="font-heading text-[11px] font-semibold tracking-[-0.04em]">
        UA
      </span>
      <span className="absolute inset-x-1.5 bottom-1 h-px bg-primary-foreground/20" />
    </span>
  )
}
