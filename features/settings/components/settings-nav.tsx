"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BellIcon,
  PaletteIcon,
  SettingsIcon,
  ShieldIcon,
  SlidersHorizontalIcon,
  UserIcon,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

interface SettingsNavItem {
  href: string
  label: string
  description: string
  icon: LucideIcon
}

export const SETTINGS_NAV_ITEMS: SettingsNavItem[] = [
  {
    href: "/settings/general",
    label: "General",
    description: "Workspace identity and locale",
    icon: SlidersHorizontalIcon,
  },
  {
    href: "/settings/appearance",
    label: "Appearance",
    description: "Personal theme and density",
    icon: PaletteIcon,
  },
  {
    href: "/settings/security",
    label: "Security",
    description: "Password and 2FA policy",
    icon: ShieldIcon,
  },
  {
    href: "/settings/notifications",
    label: "Notifications",
    description: "Workspace delivery defaults",
    icon: BellIcon,
  },
  {
    href: "/settings/profile",
    label: "Profile",
    description: "Your account and sessions",
    icon: UserIcon,
  },
]

export function SettingsNav() {
  const pathname = usePathname()

  return (
    <nav aria-label="Settings sections" className="min-w-0 lg:sticky lg:top-24">
      <div className="-mx-4 overflow-x-auto px-4 pb-1 lg:mx-0 lg:overflow-visible lg:px-0">
        <ul className="flex min-w-max gap-1 lg:min-w-0 lg:flex-col">
          {SETTINGS_NAV_ITEMS.map((item) => {
            const active = pathname === item.href
            const Icon = item.icon

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group flex min-h-11 items-center gap-2.5 rounded-lg border border-transparent px-3 py-2 transition-colors",
                    "outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50",
                    active
                      ? "border-border/70 bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  )}
                >
                  <Icon
                    aria-hidden="true"
                    className={cn(
                      "size-4 shrink-0",
                      active ? "text-foreground" : "text-muted-foreground"
                    )}
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium">
                      {item.label}
                    </span>
                    <span className="hidden text-[10px] leading-4 text-muted-foreground lg:block">
                      {item.description}
                    </span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
      <p className="mt-4 hidden items-center gap-1.5 px-3 text-[10px] text-muted-foreground lg:flex">
        <SettingsIcon aria-hidden="true" className="size-3" />
        Workspace settings are demo values.
      </p>
    </nav>
  )
}
