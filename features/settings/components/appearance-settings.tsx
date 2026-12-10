"use client"

import { ThemeCustomizer } from "@/components/theme"

export function AppearanceSettings() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold tracking-[-0.01em]">Appearance</h2>
        <p className="text-sm leading-6 text-muted-foreground">
          Personal theme, accent, radius, and density. This is saved in this
          browser for your session, not for the workspace.
        </p>
      </div>
      <ThemeCustomizer />
    </div>
  )
}
