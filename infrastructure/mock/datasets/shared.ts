export const DEMO_NOW = "2026-12-08T09:00:00.000Z"

const DEMO_NOW_MS = Date.parse(DEMO_NOW)

export function fixtureTimestamp(offsetMinutes: number): string {
  return new Date(DEMO_NOW_MS + offsetMinutes * 60_000).toISOString()
}

export function fixtureId(prefix: string, index: number): string {
  return `${prefix}_${String(index).padStart(4, "0")}`
}
