import type { Metadata } from "next"

import { SupportTicketDetailPage } from "@/features/support"

export const metadata: Metadata = {
  title: "Support ticket | Universal Admin Dashboard",
}

export default async function SupportTicketPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return <SupportTicketDetailPage id={id} />
}
