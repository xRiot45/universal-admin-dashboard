import type { Metadata } from "next"

import { UserManagement } from "@/features/users/components/user-management"

export const metadata: Metadata = {
  title: "Users | Universal Admin Dashboard",
}

export default function UsersPage() {
  return <UserManagement />
}
