"use client"

import {
  CheckIcon,
  ChevronDownIcon,
  PanelLeftCloseIcon,
  PanelLeftIcon,
  PanelLeftOpenIcon,
  PanelsTopLeftIcon,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAppearance } from "@/components/theme"
import type { SidebarVariant } from "@/lib/types/theme"
import {
  SIDEBAR_VARIANT_DESCRIPTIONS,
  SIDEBAR_VARIANT_LABELS,
  SIDEBAR_VARIANTS,
  isCompactSidebarVariant,
} from "@/lib/utils/sidebar"
import { cn } from "@/lib/utils"

const VARIANT_ICONS: Record<
  SidebarVariant,
  React.ComponentType<React.SVGProps<SVGSVGElement>>
> = {
  expanded: PanelLeftIcon,
  collapsed: PanelLeftCloseIcon,
  "icon-only": PanelLeftOpenIcon,
  floating: PanelsTopLeftIcon,
}

interface SidebarLayoutMenuProps {
  variant: SidebarVariant
}

export function SidebarLayoutMenu({ variant }: SidebarLayoutMenuProps) {
  const { updateAppearance } = useAppearance()
  const compact = isCompactSidebarVariant(variant)

  function selectVariant(next: SidebarVariant) {
    if (next === variant) {
      return
    }

    const result = updateAppearance({ sidebar: { variant: next } })

    if (result.ok) {
      toast.success("Sidebar layout updated.")
      return
    }

    toast.error(result.error)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Change sidebar layout"
        render={
          compact ? (
            <Button
              variant="ghost"
              size="icon-sm"
              title="Change sidebar layout"
              className="tap-target size-9 text-muted-foreground"
            />
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className="tap-target h-9 w-full justify-between px-2 text-xs text-muted-foreground"
            />
          )
        }
      >
        {compact ? (
          <PanelsTopLeftIcon aria-hidden="true" className="size-4" />
        ) : (
          <>
            <span className="flex items-center gap-2">
              <PanelsTopLeftIcon aria-hidden="true" className="size-4" />
              Layout
            </span>
            <span className="flex items-center gap-1">
              {SIDEBAR_VARIANT_LABELS[variant]}
              <ChevronDownIcon
                aria-hidden="true"
                className="size-3.5 opacity-60"
              />
            </span>
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" side="top" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Sidebar layout</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {SIDEBAR_VARIANTS.map((option) => {
            const Icon = VARIANT_ICONS[option]
            const selected = option === variant

            return (
              <DropdownMenuItem
                key={option}
                onClick={() => selectVariant(option)}
                className={cn(
                  "items-start gap-2.5 py-2",
                  selected && "bg-accent/60"
                )}
              >
                <Icon
                  aria-hidden="true"
                  className="mt-0.5 size-4 text-muted-foreground"
                />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-sm font-medium">
                    {SIDEBAR_VARIANT_LABELS[option]}
                  </span>
                  <span className="text-[11px] leading-4 text-muted-foreground">
                    {SIDEBAR_VARIANT_DESCRIPTIONS[option]}
                  </span>
                </span>
                {selected ? (
                  <CheckIcon
                    aria-hidden="true"
                    className="mt-0.5 size-3.5 text-foreground"
                  />
                ) : null}
              </DropdownMenuItem>
            )
          })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
