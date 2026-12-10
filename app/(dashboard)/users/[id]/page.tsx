import type { Metadata } from "next"

import { UserDetailPage } from "@/features/users/components/user-detail-page"

export const metadata: Metadata = {
  title: "User details | Universal Admin Dashboard",
}

export default async function UserPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return <UserDetailPage id={id} />
}
