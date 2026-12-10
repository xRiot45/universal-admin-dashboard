import type { DashboardPreviewState } from "@/features/dashboard"

export function parseAnalyticsPreviewState(
  value: string | null
): DashboardPreviewState | undefined {
  return value === "empty" || value === "error" ? value : undefined
}
