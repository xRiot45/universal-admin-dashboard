import { CompositionProvider } from "@/composition/providers"
import { AppShell } from "@/components/layout/app-shell"
import { AuthGuard } from "@/features/auth/components/auth-guard"
import { ModuleAccessGuard } from "@/features/auth/components/module-access-guard"
import { serverEnv } from "@/lib/config/env.server"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AuthGuard>
      <ModuleAccessGuard>
        <CompositionProvider dataSource={serverEnv.DATA_SOURCE}>
          <AppShell>{children}</AppShell>
        </CompositionProvider>
      </ModuleAccessGuard>
    </AuthGuard>
  )
}
