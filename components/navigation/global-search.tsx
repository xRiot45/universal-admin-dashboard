"use client"

import * as React from "react"
import { SearchIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useCommandPaletteStore } from "@/stores/command-palette.store"

function getShortcutLabel(): string {
  if (typeof navigator === "undefined") {
    return "Ctrl K"
  }

  return /mac|iphone|ipad/i.test(navigator.userAgent) ? "⌘K" : "Ctrl K"
}

function subscribeToPlatform() {
  return () => {}
}

export function GlobalSearch() {
  const setOpen = useCommandPaletteStore((state) => state.setOpen)
  const shortcut = React.useSyncExternalStore(
    subscribeToPlatform,
    getShortcutLabel,
    () => "Ctrl K"
  )

  return (
    <>
      <Button
        variant="outline"
        className="hidden h-9 w-52 justify-start gap-2 border-border/80 bg-background/50 px-2.5 text-muted-foreground shadow-none hover:bg-muted/50 lg:inline-flex"
        onClick={() => setOpen(true)}
        aria-label="Open search"
        aria-keyshortcuts="Control+K Meta+K"
      >
        <SearchIcon aria-hidden="true" className="size-4" />
        <span className="text-xs">Search</span>
        <span className="ml-auto inline-flex h-5 items-center rounded-md border border-border/70 bg-muted/50 px-1.5 font-mono text-[10px] text-muted-foreground">
          {shortcut}
        </span>
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="tap-target size-9 text-muted-foreground lg:hidden"
        onClick={() => setOpen(true)}
        aria-label="Open search"
        aria-keyshortcuts="Control+K Meta+K"
      >
        <SearchIcon aria-hidden="true" className="size-4" />
      </Button>
    </>
  )
}
