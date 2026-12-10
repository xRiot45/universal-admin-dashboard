"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeftRightIcon,
  ChevronDownIcon,
  LogOutIcon,
  SettingsIcon,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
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
import { useAuth } from "@/features/auth/hooks/use-auth"
import { cn } from "@/lib/utils"

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/)
  const first = parts[0]?.[0] ?? ""
  const last = parts.length > 1 ? parts[parts.length - 1]?.[0] : ""

  return `${first}${last}`.toUpperCase()
}

export function UserMenu() {
  const { user, isLoading, logout } = useAuth()
  const router = useRouter()

  if (isLoading || !user) {
    return null
  }

  const initials = getInitials(user.name)

  function handleSignOut() {
    logout()
    router.replace("/login")
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Open user menu for ${user.name}`}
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
          {user.avatar ? <AvatarImage src={user.avatar} alt="" /> : null}
          <AvatarFallback className="bg-primary/10 text-[10px] font-semibold text-primary">
            {initials}
          </AvatarFallback>
        </Avatar>
        <span className="hidden min-w-0 flex-col lg:flex">
          <span className="truncate text-xs leading-3.5 font-medium">
            {user.name}
          </span>
          <span className="truncate text-[10px] leading-3.5 text-muted-foreground">
            {user.roleLabel}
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
                {user.avatar ? <AvatarImage src={user.avatar} alt="" /> : null}
                <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-foreground">
                  {user.name}
                </span>
                <span className="block truncate text-xs font-normal text-muted-foreground">
                  {user.email}
                </span>
              </span>
            </span>
          </DropdownMenuLabel>
          <div className="flex flex-wrap items-center gap-1.5 px-2 pb-2">
            <Badge
              variant="secondary"
              className="h-5 rounded-md px-1.5 text-[10px] font-normal"
            >
              {user.roleLabel}
            </Badge>
            <Badge
              variant="outline"
              className="h-5 rounded-md px-1.5 text-[10px] font-normal text-muted-foreground"
            >
              Demo account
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
          <DropdownMenuItem onClick={handleSignOut} className="min-h-10">
            <ArrowLeftRightIcon aria-hidden="true" className="size-4" />
            Switch demo account
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            variant="destructive"
            onClick={handleSignOut}
            className="min-h-10"
          >
            <LogOutIcon aria-hidden="true" className="size-4" />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
