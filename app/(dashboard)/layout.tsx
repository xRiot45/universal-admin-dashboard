import { CompositionProvider } from "@/composition/providers"
import { AppShell } from "@/components/layout/app-shell"
import { serverEnv } from "@/lib/config/env.server"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <CompositionProvider dataSource={serverEnv.DATA_SOURCE}>
      <AppShell>{children}</AppShell>
    </CompositionProvider>
  )
}
