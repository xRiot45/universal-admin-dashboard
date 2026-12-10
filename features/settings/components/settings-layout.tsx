import { SettingsNav } from "@/features/settings/components/settings-nav"

export function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-[22px] leading-tight font-semibold tracking-[-0.02em] text-foreground sm:text-2xl">
          Settings
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Workspace policy, personal appearance, and the account behind your
          session.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-8">
        <SettingsNav />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  )
}
