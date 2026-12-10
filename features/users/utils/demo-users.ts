export const DEMO_USER_IDS = new Set([
  "usr_0001",
  "usr_0002",
  "usr_0003",
  "usr_0004",
  "usr_0005",
])

export function isDemoUser(userId: string): boolean {
  return DEMO_USER_IDS.has(userId)
}
