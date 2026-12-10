import type { Metadata } from "next"

import { ReportDetailPage } from "@/features/reports"

export const metadata: Metadata = {
  title: "Report detail | Universal Admin Dashboard",
}

export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return <ReportDetailPage id={id} />
}
