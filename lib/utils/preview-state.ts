export type PreviewState = "empty" | "error"

export function parsePreviewState(
  value: string | null
): PreviewState | undefined {
  return value === "empty" || value === "error" ? value : undefined
}
