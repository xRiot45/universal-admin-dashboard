import Link from "next/link"

import type { NavigationItemId } from "@/composition/registries/navigation.registry"
import { NavIcon } from "@/components/navigation/nav-icon"
import { Separator } from "@/components/ui/separator"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { AuthorizedNavigationGroup } from "@/features/auth/utils/authorized-navigation"
import { cn } from "@/lib/utils"

type SidebarNavVariant =
  "expanded" | "collapsed" | "icon-only" | "floating" | "mobile"

interface SidebarNavProps {
  activeId?: NavigationItemId
  groups: AuthorizedNavigationGroup[]
  onNavigate?: () => void
  variant?: SidebarNavVariant
}

export function SidebarNav({
  activeId,
  groups,
  onNavigate,
  variant = "expanded",
}: SidebarNavProps) {
  const compact = variant === "collapsed" || variant === "icon-only"
  const showGroups =
    variant === "expanded" || variant === "floating" || variant === "mobile"
  const showLabels = variant !== "collapsed" && variant !== "icon-only"

  return (
    <nav aria-label="Primary" className="w-full">
      <div
        className={cn(
          variant === "icon-only" ? "space-y-1" : "space-y-4",
          variant === "mobile" && "space-y-3.5"
        )}
      >
        {groups.map(({ group, items }, groupIndex) => {
          if (items.length === 0) {
            return null
          }

          return (
            <div key={group.id}>
              {showGroups ? (
                <p className="mb-1.5 px-2.5 text-[11px] font-medium text-muted-foreground">
                  {group.label}
                </p>
              ) : null}
              {variant === "collapsed" && groupIndex > 0 ? (
                <Separator className="mx-2 my-2 w-auto bg-sidebar-border/70" />
              ) : null}
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const active = item.id === activeId
                  const linkClassName = cn(
                    "group/nav relative flex items-center gap-2.5 rounded-lg text-[13px] transition-[background-color,color,box-shadow] duration-150 ease-[var(--ease-out)] outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring/60",
                    variant === "mobile" ? "h-11 px-2.5" : "h-9 px-2.5",
                    compact && "justify-center px-0",
                    active
                      ? "bg-sidebar-accent font-semibold text-sidebar-accent-foreground shadow-[inset_0_0_0_1px_var(--sidebar-border)]"
                      : "font-medium text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
                  )

                  const content = (
                    <>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute top-1/2 left-0 h-4 w-0.5 -translate-y-1/2 rounded-r-full bg-sidebar-primary transition-opacity duration-150",
                          active ? "opacity-100" : "opacity-0"
                        )}
                      />
                      <span
                        className={cn(
                          "grid size-7 shrink-0 place-items-center rounded-md transition-colors duration-150",
                          active
                            ? "bg-sidebar-primary/10 text-sidebar-primary"
                            : "text-muted-foreground group-hover/nav:text-foreground"
                        )}
                      >
                        <NavIcon name={item.icon} />
                      </span>
                      <span
                        className={cn(
                          "truncate",
                          !showLabels && "sr-only",
                          variant === "mobile" && "text-sm"
                        )}
                      >
                        {item.label}
                      </span>
                    </>
                  )

                  if (compact) {
                    return (
                      <li key={item.id}>
                        <Tooltip>
                          <TooltipTrigger
                            render={
                              <Link
                                href={item.href}
                                onClick={onNavigate}
                                aria-current={active ? "page" : undefined}
                                className={linkClassName}
                              />
                            }
                          >
                            {content}
                          </TooltipTrigger>
                          <TooltipContent side="right" sideOffset={10}>
                            {item.label}
                          </TooltipContent>
                        </Tooltip>
                      </li>
                    )
                  }

                  return (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={linkClassName}
                      >
                        {content}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </div>
    </nav>
  )
}
