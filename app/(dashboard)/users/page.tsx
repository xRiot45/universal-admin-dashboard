import type { Metadata } from "next"

import { ModulePlaceholder } from "@/components/layout/module-placeholder"

export const metadata: Metadata = {
  title: "Users | Universal Admin Dashboard",
}

export default function UsersPage() {
  return <ModulePlaceholder moduleId="users" />
}
