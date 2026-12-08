import type { Metadata } from "next"

import { ModulePlaceholder } from "@/components/layout/module-placeholder"

export const metadata: Metadata = {
  title: "Audit Logs | Universal Admin Dashboard",
}

export default function AuditLogsPage() {
  return <ModulePlaceholder moduleId="audit-logs" />
}
