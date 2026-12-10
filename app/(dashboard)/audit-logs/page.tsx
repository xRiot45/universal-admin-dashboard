import type { Metadata } from "next"

import { AuditLogManagement } from "@/features/audit-logs"

export const metadata: Metadata = {
  title: "Audit Logs | Universal Admin Dashboard",
}

export default function AuditLogsPage() {
  return <AuditLogManagement />
}
