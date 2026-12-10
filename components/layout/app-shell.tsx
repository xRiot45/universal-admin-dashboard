"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { toast } from "sonner"

import { AppHeader } from "@/components/layout/app-header"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { MobileNav } from "@/components/layout/mobile-nav"
import { CommandPalette } from "@/components/navigation/command-palette"
import { useAppearance } from "@/components/theme"
import { TooltipProvider } from "@/components/ui/tooltip"
import { getActiveNavigationItem, getBreadcrumbs } from "@/lib/utils/navigation"
import {
  getSidebarContentOffset,
  getToggledSidebarVariant,
} from "@/lib/utils/sidebar"
import { useAuthorizedNavigation } from "@/features/auth/hooks/use-authorized-navigation"
import { useCommandPaletteStore } from "@/stores/command-palette.store"
import { cn } from "@/lib/utils"

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false
  }

  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { config, updateAppearance } = useAppearance()
  const navigation = useAuthorizedNavigation()
  const togglePalette = useCommandPaletteStore((state) => state.toggle)

  const activeItem = getActiveNavigationItem(pathname, navigation.items)
  const breadcrumbs = getBreadcrumbs(pathname, navigation.items)
  const variant = config.sidebar.variant
  const contentOffset = getSidebarContentOffset(variant)

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.altKey) {
        return
      }

      const key = event.key.toLowerCase()

      if (key === "k") {
        event.preventDefault()
        togglePalette()
        return
      }

      if (key !== "b" || isTypingTarget(event.target)) {
        return
      }

      event.preventDefault()

      const result = updateAppearance({
        sidebar: { variant: getToggledSidebarVariant(variant) },
      })

      if (!result.ok) {
        toast.error(result.error)
      }
    }

    window.addEventListener("keydown", onKeyDown)

    return () => {
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [togglePalette, updateAppearance, variant])

  return (
    <TooltipProvider delay={350}>
      <a
        href="#main-content"
        className="fixed top-3 left-4 z-[100] -translate-y-24 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground shadow-lg transition-transform duration-150 ease-[var(--ease-out)] focus:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
      >
        Skip to content
      </a>

      <div className="min-h-svh bg-muted/20">
        <AppSidebar
          activeId={activeItem?.id}
          groups={navigation.groups}
          variant={variant}
        />

        <div
          data-shell-content
          className={cn(
            "flex min-h-svh flex-col transition-[padding] duration-200 ease-[var(--ease-out)] motion-reduce:transition-none",
            contentOffset
          )}
        >
          <AppHeader breadcrumbs={breadcrumbs} variant={variant} />
          <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
            <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
              {children}
            </div>
          </main>
        </div>

        <MobileNav activeId={activeItem?.id} groups={navigation.groups} />
        <CommandPalette items={navigation.items} />
      </div>
    </TooltipProvider>
  )
}
