"use client"

import * as React from "react"
import { CheckIcon, MonitorIcon, MoonIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"

import { buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useMounted } from "@/hooks/use-mounted"
import { cn } from "@/lib/utils"

import type { ThemeMode } from "@/lib/types/theme"

const THEME_OPTIONS: Array<{
  value: ThemeMode
  label: string
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>
}> = [
  { value: "light", label: "Light", icon: SunIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
  { value: "system", label: "System", icon: MonitorIcon },
]

interface ThemeSwitcherProps {
  variant?: "dropdown" | "segmented"
  className?: string
}

function CurrentIcon({ value }: { value: ThemeMode }) {
  const option = THEME_OPTIONS.find((item) => item.value === value)
  const Icon = option?.icon ?? MonitorIcon

  return <Icon aria-hidden="true" className="size-4" />
}

export function ThemeSwitcher({
  variant = "dropdown",
  className,
}: ThemeSwitcherProps) {
  const { theme, setTheme } = useTheme()
  const mounted = useMounted()
  const current = (theme ?? "system") as ThemeMode

  if (!mounted) {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "rounded-md border border-border bg-muted/40",
          variant === "segmented" ? "h-9 w-[210px]" : "h-8 w-28",
          className
        )}
      />
    )
  }

  if (variant === "segmented") {
    return (
      <Tabs
        value={current}
        onValueChange={(value, details) => {
          if (details.reason === "none") {
            setTheme(String(value))
          }
        }}
        className={className}
      >
        <TabsList aria-label="Theme">
          {THEME_OPTIONS.map((option) => (
            <TabsTrigger key={option.value} value={option.value}>
              <CurrentIcon value={option.value} />
              {option.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "gap-2",
          className
        )}
      >
        <CurrentIcon value={current} />
        <span>
          {THEME_OPTIONS.find((item) => item.value === current)?.label}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Theme</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {THEME_OPTIONS.map((option) => {
            const Icon = option.icon

            return (
              <DropdownMenuItem
                key={option.value}
                onClick={() => setTheme(option.value)}
              >
                <Icon aria-hidden="true" className="size-4" />
                <span>{option.label}</span>
                {current === option.value ? (
                  <CheckIcon aria-hidden="true" className="ml-auto size-4" />
                ) : null}
              </DropdownMenuItem>
            )
          })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
