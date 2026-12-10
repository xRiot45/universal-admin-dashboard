import { FILE_CATEGORY_META } from "../config/file-meta"
import type { FileCategory } from "../types/file.types"
import { cn } from "@/lib/utils"

export function FileIcon({
  category,
  className,
}: {
  category: FileCategory
  className?: string
}) {
  const Icon = FILE_CATEGORY_META[category].icon

  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground",
        className
      )}
    >
      <Icon className="size-4" />
    </span>
  )
}
