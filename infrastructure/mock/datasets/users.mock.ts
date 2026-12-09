import type { User, UserStatus } from "@/features/users/types/user.types"

import { fixtureId, fixtureTimestamp } from "./shared"

const DEMO_ACCOUNTS = [
  { name: "Alex Super Admin", email: "alex@example.com" },
  { name: "Adam Admin", email: "adam@example.com" },
  { name: "Sarah Manager", email: "sarah@example.com" },
  { name: "John Staff", email: "john@example.com" },
  { name: "Guest Viewer", email: "guest@example.com" },
]

const FIRST_NAMES = [
  "Maya",
  "Daniel",
  "Olivia",
  "Ethan",
  "Sophia",
  "Liam",
  "Noah",
  "Ava",
  "Mason",
  "Isabella",
]

const LAST_NAMES = ["Turner", "Bennett", "Carter", "Hayes", "Brooks"]

const STATUSES: UserStatus[] = [
  ...Array<UserStatus>(40).fill("active"),
  ...Array<UserStatus>(4).fill("inactive"),
  ...Array<UserStatus>(3).fill("invited"),
  ...Array<UserStatus>(3).fill("suspended"),
]

function createIdentity(index: number) {
  if (index < DEMO_ACCOUNTS.length) {
    return DEMO_ACCOUNTS[index]!
  }

  const generatedIndex = index - DEMO_ACCOUNTS.length
  const first = FIRST_NAMES[generatedIndex % FIRST_NAMES.length]!
  const last =
    LAST_NAMES[
      Math.floor(generatedIndex / FIRST_NAMES.length) % LAST_NAMES.length
    ]!

  return {
    name: `${first} ${last}`,
    email: `${first.toLowerCase()}.${last.toLowerCase()}${index + 1}@example.com`,
  }
}

export function createUsersFixture(): User[] {
  return Array.from({ length: 50 }, (_, index) => {
    const identity = createIdentity(index)
    const createdAt = fixtureTimestamp(-(index + 1) * 360)
    const updatedAt = fixtureTimestamp(-(index + 1) * 360 + 30)

    return {
      id: fixtureId("usr", index + 1),
      name: identity.name,
      email: identity.email,
      roleId: fixtureId("role", (index % 6) + 1),
      status: STATUSES[index] ?? "active",
      createdAt,
      updatedAt,
    }
  })
}
