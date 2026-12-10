import type { Metadata } from "next"

import { RoleDetailPage } from "@/features/roles/components/role-detail-page"

export const metadata: Metadata = {
  title: "Role details | Universal Admin Dashboard",
}

export default async function RolePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return <RoleDetailPage id={id} />
}
