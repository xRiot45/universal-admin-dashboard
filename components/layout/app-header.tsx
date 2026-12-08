"use client"

import Link from "next/link"
import { MenuIcon, PanelLeftCloseIcon, PanelLeftOpenIcon } from "lucide-react"
import { toast } from "sonner"

import { BrandMark } from "@/components/navigation/brand-mark"
import { Breadcrumbs } from "@/components/navigation/breadcrumbs"
import { GlobalSearch } from "@/components/navigation/global-search"
import { NotificationMenu } from "@/components/navigation/notification-menu"
import { UserMenu } from "@/components/navigation/user-menu"
import { Button } from "@/components/ui/button"
import { useAppearance } from "@/components/theme"
import type { BreadcrumbItem } from "@/lib/utils/navigation"
import {
  getToggledSidebarVariant,
  isCompactSidebarVariant,
} from "@/lib/utils/sidebar"
import type { SidebarVariant } from "@/lib/types/theme"
import { useSidebarStore } from "@/stores/sidebar.store"

import { ThemeSwitcher } from "@/components/theme/theme-switcher"

interface AppHeaderProps {
  breadcrumbs: BreadcrumbItem[]
  variant: SidebarVariant
}

export function AppHeader({ breadcrumbs, variant }: AppHeaderProps) {
  const { updateAppearance } = useAppearance()
  const toggleMobile = useSidebarStore((state) => state.toggleMobile)
  const compact = isCompactSidebarVariant(variant)

  function toggleSidebar() {
    const result = updateAppearance({
      sidebar: { variant: getToggledSidebarVariant(variant) },
    })

    if (!result.ok) {
      toast.error(result.error)
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-border/60 bg-background/80 px-3 backdrop-blur-md supports-[backdrop-filter]:bg-background/70 sm:gap-3 sm:px-4 lg:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="tap-target size-9 shrink-0 text-muted-foreground lg:hidden"
        onClick={toggleMobile}
        aria-label="Open navigation"
        aria-controls="mobile-nav"
      >
        <MenuIcon aria-hidden="true" className="size-4" />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        className="tap-target hidden size-9 shrink-0 text-muted-foreground lg:inline-flex"
        onClick={toggleSidebar}
        aria-label={compact ? "Expand sidebar" : "Collapse sidebar"}
        aria-controls="app-sidebar"
      >
        {compact ? (
          <PanelLeftOpenIcon aria-hidden="true" className="size-4" />
        ) : (
          <PanelLeftCloseIcon aria-hidden="true" className="size-4" />
        )}
      </Button>

      <Link
        href="/dashboard"
        className="flex min-w-0 items-center gap-2 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/60 lg:hidden"
        aria-label="Universal Admin dashboard"
      >
        <BrandMark className="size-7 rounded-lg" />
        <span className="hidden truncate text-xs font-semibold tracking-[-0.01em] sm:block">
          Universal Admin
        </span>
      </Link>

      <Breadcrumbs items={breadcrumbs} className="hidden md:flex" />

      <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1">
        <GlobalSearch />
        <span className="mx-0.5 hidden h-5 w-px bg-border/70 sm:block" />
        <ThemeSwitcher variant="icon" className="tap-target" />
        <NotificationMenu />
        <UserMenu />
      </div>
    </header>
  )
}
