"use client"

import Link from "next/link"
import { BellIcon, BellOffIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function NotificationMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Notifications"
        render={
          <Button
            variant="ghost"
            size="icon"
            className="tap-target size-9 text-muted-foreground"
          />
        }
      >
        <BellIcon aria-hidden="true" className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-80 max-w-[calc(100vw-1rem)] p-0"
      >
        <div className="flex items-center justify-between border-b border-border/60 px-3.5 py-3">
          <p className="text-sm font-medium">Notifications</p>
          <span className="text-[10px] text-muted-foreground">Inbox</span>
        </div>
        <div className="flex flex-col items-center px-5 py-8 text-center">
          <span className="grid size-10 place-items-center rounded-xl bg-muted/60 text-muted-foreground">
            <BellOffIcon aria-hidden="true" className="size-4.5" />
          </span>
          <p className="mt-3 text-sm font-medium text-foreground">
            No notifications yet.
          </p>
          <p className="mt-1 max-w-[15rem] text-xs leading-5 text-muted-foreground">
            The notification center arrives in Phase 7. Nothing is waiting for
            you here.
          </p>
        </div>
        <div className="border-t border-border/60 p-1">
          <DropdownMenuItem
            render={<Link href="/notifications" />}
            className="min-h-10 justify-center rounded-md py-2 text-xs text-muted-foreground"
          >
            Open notification center
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
