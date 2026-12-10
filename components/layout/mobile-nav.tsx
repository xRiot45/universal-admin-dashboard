"use client"

import { BrandMark } from "@/components/navigation/brand-mark"
import type { NavigationItemId } from "@/composition/registries/navigation.registry"
import type { AuthorizedNavigationGroup } from "@/features/auth/utils/authorized-navigation"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { useSidebarStore } from "@/stores/sidebar.store"

import { SidebarNav } from "./sidebar-nav"

interface MobileNavProps {
  activeId?: NavigationItemId
  groups: AuthorizedNavigationGroup[]
}

export function MobileNav({ activeId, groups }: MobileNavProps) {
  const open = useSidebarStore((state) => state.mobileOpen)
  const setOpen = useSidebarStore((state) => state.setMobileOpen)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent
        id="mobile-nav"
        side="left"
        className="w-[min(88vw,20rem)] max-w-none gap-0 p-0 data-[side=left]:w-[min(88vw,20rem)]"
      >
        <SheetHeader className="border-b border-border/60 px-5 pt-5 pr-12 pb-4">
          <div className="flex items-center gap-2.5">
            <BrandMark />
            <div className="min-w-0">
              <SheetTitle className="truncate text-sm font-semibold">
                Universal Admin
              </SheetTitle>
              <p className="truncate text-[11px] text-muted-foreground">
                Demo workspace
              </p>
            </div>
          </div>
          <SheetDescription className="pt-2 text-xs">
            Navigation for this demo workspace.
          </SheetDescription>
        </SheetHeader>

        <div className="shell-scroll min-h-0 flex-1 overflow-y-auto px-3 py-2">
          <SidebarNav
            activeId={activeId}
            groups={groups}
            variant="mobile"
            onNavigate={() => setOpen(false)}
          />
        </div>

        <div className="border-t border-border/60 p-4">
          <p className="text-[11px] font-medium text-foreground">
            Demo workspace
          </p>
          <p className="text-[10px] text-muted-foreground">
            Local template, no backend attached.
          </p>
        </div>
      </SheetContent>
    </Sheet>
  )
}
