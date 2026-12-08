"use client"

import Link from "next/link"
import { ChevronDownIcon, LogOutIcon, SettingsIcon } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

export const SHELL_USER = {
  name: "Alex Super Admin",
  email: "alex@example.com",
  initials: "AS",
  label: "Demo account",
}

export function UserMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open user menu"
        render={
          <button
            type="button"
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "tap-target h-9 gap-2 rounded-full pr-1 pl-1 text-left lg:pr-2"
            )}
          />
        }
      >
        <Avatar size="sm" className="size-7">
          <AvatarFallback className="bg-primary/10 text-[10px] font-semibold text-primary">
            {SHELL_USER.initials}
          </AvatarFallback>
        </Avatar>
        <span className="hidden min-w-0 flex-col lg:flex">
          <span className="truncate text-xs leading-3.5 font-medium">
            {SHELL_USER.name}
          </span>
          <span className="truncate text-[10px] leading-3.5 text-muted-foreground">
            {SHELL_USER.label}
          </span>
        </span>
        <ChevronDownIcon
          aria-hidden="true"
          className="hidden size-3.5 text-muted-foreground lg:block"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="p-2">
            <span className="flex items-center gap-2.5">
              <Avatar size="default">
                <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                  {SHELL_USER.initials}
                </AvatarFallback>
              </Avatar>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-foreground">
                  {SHELL_USER.name}
                </span>
                <span className="block truncate text-xs font-normal text-muted-foreground">
                  {SHELL_USER.email}
                </span>
              </span>
            </span>
          </DropdownMenuLabel>
          <div className="px-2 pb-2">
            <Badge
              variant="secondary"
              className="h-5 rounded-md px-1.5 text-[10px] font-normal"
            >
              {SHELL_USER.label}
            </Badge>
          </div>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            render={<Link href="/settings" />}
            className="min-h-10"
          >
            <SettingsIcon aria-hidden="true" className="size-4" />
            Account settings
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled
            className="min-h-10 text-muted-foreground"
            aria-label="Sign out is available in Phase 5"
          >
            <LogOutIcon aria-hidden="true" className="size-4" />
            Sign out
            <DropdownMenuShortcut>Phase 5</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
