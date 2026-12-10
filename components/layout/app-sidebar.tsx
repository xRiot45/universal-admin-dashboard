import Link from "next/link"

import { BrandMark } from "@/components/navigation/brand-mark"
import type { NavigationItemId } from "@/composition/registries/navigation.registry"
import type { AuthorizedNavigationGroup } from "@/features/auth/utils/authorized-navigation"
import type { SidebarVariant } from "@/lib/types/theme"
import { cn } from "@/lib/utils"
import { isCompactSidebarVariant } from "@/lib/utils/sidebar"

import { SidebarLayoutMenu } from "./sidebar-layout-menu"
import { SidebarNav } from "./sidebar-nav"

interface AppSidebarProps {
  activeId?: NavigationItemId
  groups: AuthorizedNavigationGroup[]
  variant: SidebarVariant
}

export function AppSidebar({ activeId, groups, variant }: AppSidebarProps) {
  const compact = isCompactSidebarVariant(variant)
  const floating = variant === "floating"

  return (
    <aside
      id="app-sidebar"
      aria-label="Sidebar"
      data-variant={variant}
      className={cn(
        "z-40 hidden flex-col overflow-hidden bg-sidebar text-sidebar-foreground transition-[width] duration-200 ease-[var(--ease-out)] motion-reduce:transition-none lg:flex",
        floating
          ? "fixed top-3 bottom-3 left-3 w-64 rounded-2xl border border-sidebar-border shadow-[0_20px_60px_-28px_oklch(0_0_0/0.45)]"
          : "fixed inset-y-0 left-0 border-r border-sidebar-border",
        variant === "expanded" && "w-64",
        variant === "collapsed" && "w-[4.5rem]",
        variant === "icon-only" && "w-16"
      )}
    >
      <div
        className={cn(
          "flex h-14 shrink-0 items-center border-b border-sidebar-border/60",
          compact ? "justify-center px-2" : "px-3"
        )}
      >
        <Link
          href="/dashboard"
          className={cn(
            "flex min-w-0 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring/60",
            compact ? "justify-center" : "w-full px-1 py-1"
          )}
          aria-label="Universal Admin dashboard"
        >
          <BrandMark />
          {!compact ? (
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-semibold tracking-[-0.01em]">
                Universal Admin
              </span>
              <span className="block truncate text-[11px] text-muted-foreground">
                Demo workspace
              </span>
            </span>
          ) : null}
        </Link>
      </div>

      <div className="sidebar-scroll min-h-0 flex-1 overflow-y-auto px-2 py-3">
        <SidebarNav activeId={activeId} groups={groups} variant={variant} />
      </div>

      <div
        className={cn(
          "shrink-0 border-t border-sidebar-border/70",
          compact ? "p-2" : "p-2.5"
        )}
      >
        {compact ? (
          <div className="flex justify-center">
            <SidebarLayoutMenu variant={variant} />
          </div>
        ) : (
          <div className="rounded-xl border border-sidebar-border/70 bg-sidebar-accent/40 p-2">
            <div className="px-1.5 pb-1.5">
              <p className="truncate text-[12px] font-medium">Demo workspace</p>
              <p className="truncate text-[10px] text-muted-foreground">
                Local template
              </p>
            </div>
            <SidebarLayoutMenu variant={variant} />
          </div>
        )}
      </div>
    </aside>
  )
}
