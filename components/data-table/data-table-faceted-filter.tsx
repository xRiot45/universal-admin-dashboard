"use client"

import * as React from "react"
import { CheckIcon, ChevronDownIcon, SearchIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

export interface FacetOption<TValue extends string> {
  value: TValue
  label: string
  icon?: React.ComponentType<{ className?: string }>
}

interface DataTableFacetedFilterProps<TValue extends string> {
  label: string
  options: FacetOption<TValue>[]
  selected: TValue[]
  onChange: (values: TValue[]) => void
  disabled?: boolean
}

export function DataTableFacetedFilter<TValue extends string>({
  label,
  options,
  selected,
  onChange,
  disabled,
}: DataTableFacetedFilterProps<TValue>) {
  const id = React.useId()
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const selectedSet = new Set(selected)
  const normalizedQuery = query.trim().toLowerCase()
  const filteredOptions = normalizedQuery
    ? options.filter((option) =>
        option.label.toLowerCase().includes(normalizedQuery)
      )
    : options

  function toggle(value: TValue) {
    onChange(
      selectedSet.has(value)
        ? selected.filter((entry) => entry !== value)
        : [...selected, value]
    )
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) {
          setQuery("")
        }
      }}
    >
      <PopoverTrigger
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "h-11 w-full justify-between gap-1.5 sm:h-[var(--control-height)] sm:w-auto"
        )}
        aria-label={`Filter by ${label.toLowerCase()}`}
        disabled={disabled}
      >
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-muted-foreground">{label}</span>
          {selected.length > 0 ? (
            <Badge
              variant="secondary"
              className="h-5 min-w-5 rounded-md px-1 tabular-nums"
            >
              {selected.length}
            </Badge>
          ) : (
            <span className="font-medium">All</span>
          )}
        </span>
        <ChevronDownIcon
          aria-hidden="true"
          className="size-3.5 shrink-0 text-muted-foreground"
        />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[min(18rem,calc(100vw-2rem))] gap-0 p-0"
      >
        {options.length > 8 ? (
          <div className="relative border-b border-border/70 p-2">
            <SearchIcon
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 size-3.5 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={`Search ${label.toLowerCase()}`}
              aria-label={`Search ${label.toLowerCase()} options`}
              className="h-9 pl-7"
            />
          </div>
        ) : null}

        <div className="max-h-72 overflow-y-auto p-1.5">
          {filteredOptions.length === 0 ? (
            <p className="px-2 py-6 text-center text-xs text-muted-foreground">
              No options match.
            </p>
          ) : (
            filteredOptions.map((option) => {
              const checked = selectedSet.has(option.value)
              const OptionIcon = option.icon

              return (
                <label
                  key={option.value}
                  htmlFor={`${id}-${option.value}`}
                  className="flex min-h-9 cursor-pointer items-center gap-2 rounded-md px-2 text-sm transition-colors hover:bg-muted/60"
                >
                  <Checkbox
                    id={`${id}-${option.value}`}
                    checked={checked}
                    onCheckedChange={() => toggle(option.value)}
                  />
                  {OptionIcon ? (
                    <OptionIcon className="size-3.5 text-muted-foreground" />
                  ) : null}
                  <span className="min-w-0 flex-1 truncate">
                    {option.label}
                  </span>
                  {checked ? (
                    <CheckIcon
                      aria-hidden="true"
                      className="size-3.5 text-primary"
                    />
                  ) : null}
                </label>
              )
            })
          )}
        </div>

        {selected.length > 0 ? (
          <div className="border-t border-border/70 p-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 w-full justify-start px-2"
              onClick={() => onChange([])}
            >
              Clear {label.toLowerCase()}
            </Button>
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  )
}
