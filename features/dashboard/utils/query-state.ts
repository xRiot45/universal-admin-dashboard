import type { DashboardPreviewState } from "@/features/dashboard/types/dashboard.types"

export function parseDashboardPreviewState(
  value: string | string[] | null | undefined
): DashboardPreviewState | undefined {
  if (value === "empty" || value === "error") {
    return value
  }

  return undefined
}
