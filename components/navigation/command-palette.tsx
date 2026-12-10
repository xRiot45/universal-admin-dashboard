"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { CornerDownLeftIcon, SearchIcon } from "lucide-react"

import {
  NAVIGATION_GROUPS,
  type NavigationItem,
} from "@/composition/registries/navigation.registry"
import { NavIcon } from "@/components/navigation/nav-icon"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { filterNavigationItems } from "@/lib/utils/navigation"
import { useCommandPaletteStore } from "@/stores/command-palette.store"

function groupNavigationItems(items: NavigationItem[]) {
  return NAVIGATION_GROUPS.map((group) => ({
    group,
    items: items.filter((item) => item.group === group.id),
  })).filter((entry) => entry.items.length > 0)
}

export function CommandPalette({ items }: { items: NavigationItem[] }) {
  const open = useCommandPaletteStore((state) => state.open)
  const setOpen = useCommandPaletteStore((state) => state.setOpen)

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title="Search pages"
      description="Find a page or module in this workspace."
      className="sm:max-w-xl"
    >
      <CommandPaletteContent
        key={open ? "open" : "closed"}
        items={items}
        onClose={() => setOpen(false)}
      />
    </CommandDialog>
  )
}

function CommandPaletteContent({
  items,
  onClose,
}: {
  items: NavigationItem[]
  onClose: () => void
}) {
  const router = useRouter()
  const [query, setQuery] = React.useState("")

  const groups = React.useMemo(
    () => groupNavigationItems(filterNavigationItems(query, items)),
    [items, query]
  )

  function handleSelect(href: string) {
    onClose()
    router.push(href)
  }

  return (
    <Command shouldFilter={false} className="rounded-none bg-transparent p-0">
      <CommandInput
        value={query}
        onValueChange={setQuery}
        placeholder="Search pages and modules..."
        aria-label="Search pages"
        autoFocus
      />
      <CommandList className="shell-scroll max-h-[min(24rem,55vh)] px-1 py-1">
        <CommandEmpty>
          <span className="block font-medium text-foreground">
            No pages found.
          </span>
          <span className="mt-1 block text-xs text-muted-foreground">
            Try a module name such as users, billing, or audit.
          </span>
        </CommandEmpty>
        {groups.map(({ group, items }) => (
          <CommandGroup key={group.id} heading={group.label}>
            {items.map((item) => (
              <CommandItem
                key={item.id}
                value={item.id}
                onSelect={() => handleSelect(item.href)}
                className="items-start gap-2.5 rounded-lg px-2 py-2"
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-md border border-border/60 bg-muted/50 text-muted-foreground">
                  <NavIcon name={item.icon} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-medium">
                    {item.label}
                  </span>
                  <span className="truncate text-[11px] leading-4 text-muted-foreground">
                    {item.description}
                  </span>
                </span>
                <span className="mt-0.5 shrink-0 text-[10px] text-muted-foreground">
                  {group.label}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 px-3 py-2 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <SearchIcon aria-hidden="true" className="size-3.5" />
          Search the workspace
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-border/70 bg-muted/50 px-1 font-mono text-[10px]">
              ↑
            </kbd>
            <kbd className="rounded border border-border/70 bg-muted/50 px-1 font-mono text-[10px]">
              ↓
            </kbd>
            navigate
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-border/70 bg-muted/50 px-1 font-mono text-[10px]">
              <CornerDownLeftIcon aria-hidden="true" className="size-2.5" />
            </kbd>
            open
          </span>
          <span className="hidden items-center gap-1 sm:inline-flex">
            <kbd className="rounded border border-border/70 bg-muted/50 px-1 font-mono text-[10px]">
              esc
            </kbd>
            close
          </span>
        </span>
      </div>
    </Command>
  )
}
