import type { RoleKey } from "@/features/roles"

export const DEMO_PASSWORD = "demo1234"

export interface DemoAccount {
  id: string
  name: string
  email: string
  password: typeof DEMO_PASSWORD
  userId: string
  roleKey: RoleKey
  description: string
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: "alex",
    name: "Alex Super Admin",
    email: "alex@example.com",
    password: DEMO_PASSWORD,
    userId: "usr_0001",
    roleKey: "super_admin",
    description: "Every module and every action.",
  },
  {
    id: "adam",
    name: "Adam Admin",
    email: "adam@example.com",
    password: DEMO_PASSWORD,
    userId: "usr_0002",
    roleKey: "admin",
    description: "Daily administration without role deletion.",
  },
  {
    id: "sarah",
    name: "Sarah Manager",
    email: "sarah@example.com",
    password: DEMO_PASSWORD,
    userId: "usr_0003",
    roleKey: "manager",
    description: "Team oversight, reporting, and operations.",
  },
  {
    id: "john",
    name: "John Staff",
    email: "john@example.com",
    password: DEMO_PASSWORD,
    userId: "usr_0004",
    roleKey: "staff",
    description: "Files, support, and day-to-day updates.",
  },
  {
    id: "guest",
    name: "Guest Viewer",
    email: "guest@example.com",
    password: DEMO_PASSWORD,
    userId: "usr_0005",
    roleKey: "viewer",
    description: "Read-only access across the workspace.",
  },
]

export function getDemoAccount(email: string): DemoAccount | undefined {
  const normalized = email.trim().toLowerCase()

  return DEMO_ACCOUNTS.find((account) => account.email === normalized)
}
