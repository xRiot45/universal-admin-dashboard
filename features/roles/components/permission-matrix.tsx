"use client"

import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  PERMISSION_GROUPS,
  PERMISSION_LABELS,
} from "@/features/roles/config/permission-groups"
import type { Permission } from "@/features/roles"

interface PermissionMatrixProps {
  value: Permission[]
  onChange: (permissions: Permission[]) => void
  disabled?: boolean
  idPrefix: string
}

export function PermissionMatrix({
  value,
  onChange,
  disabled = false,
  idPrefix,
}: PermissionMatrixProps) {
  const selected = React.useMemo(() => new Set(value), [value])

  function toggle(permission: Permission, checked: boolean) {
    const next = new Set(selected)

    if (checked) {
      next.add(permission)
    } else {
      next.delete(permission)
    }

    onChange(
      PERMISSION_GROUPS.flatMap((group) =>
        group.permissions.filter((item) => next.has(item))
      )
    )
  }

  function toggleGroup(permissions: Permission[], checked: boolean) {
    const next = new Set(selected)

    for (const permission of permissions) {
      if (checked) {
        next.add(permission)
      } else {
        next.delete(permission)
      }
    }

    onChange(
      PERMISSION_GROUPS.flatMap((group) =>
        group.permissions.filter((item) => next.has(item))
      )
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          Permissions apply to the role record. A signed-in user receives the
          new set on the next sign-in.
        </p>
        <Badge
          variant="outline"
          className="h-5.5 rounded-md px-1.5 text-[10px] font-normal tabular-nums"
        >
          {value.length} selected
        </Badge>
      </div>

      <div className="grid items-start gap-3 sm:grid-cols-2">
        {PERMISSION_GROUPS.map((group) => {
          const groupSelected = group.permissions.filter((permission) =>
            selected.has(permission)
          ).length
          const allSelected = groupSelected === group.permissions.length
          const groupId = `${idPrefix}-${group.id}`

          return (
            <div
              key={group.id}
              role="group"
              aria-labelledby={`${groupId}-label`}
              aria-disabled={disabled}
              className="rounded-lg border border-border/70 bg-background/60 p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p
                    id={`${groupId}-label`}
                    className="text-xs font-semibold text-foreground"
                  >
                    {group.label}
                  </p>
                  <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">
                    {group.description}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  className="shrink-0 text-[10px]"
                  disabled={disabled}
                  onClick={() => toggleGroup(group.permissions, !allSelected)}
                  aria-label={`${
                    allSelected ? "Clear" : "Select"
                  } all ${group.label} permissions`}
                >
                  {allSelected ? "Clear" : "Select all"}
                </Button>
              </div>
              <div className="mt-2.5 grid gap-1.5">
                {group.permissions.map((permission) => {
                  const id = `${groupId}-${permission.replace(/\./g, "-")}`

                  return (
                    <label
                      key={permission}
                      htmlFor={id}
                      className="flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-1 text-xs text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
                    >
                      <Checkbox
                        id={id}
                        checked={selected.has(permission)}
                        disabled={disabled}
                        onCheckedChange={(checked) =>
                          toggle(permission, Boolean(checked))
                        }
                      />
                      <span>{PERMISSION_LABELS[permission]}</span>
                    </label>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
