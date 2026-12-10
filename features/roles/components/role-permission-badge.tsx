"use client"

import { Badge } from "@/components/ui/badge"
import type { Role } from "@/features/roles"

export function RoleKeyBadge({ role }: { role: Role }) {
  const isCustom = role.key.startsWith("custom_")

  return (
    <Badge
      variant={isCustom ? "info" : "outline"}
      className="h-5.5 max-w-52 gap-1 rounded-md px-1.5 font-mono text-[10px] font-normal"
      title={role.key}
    >
      <span className="truncate">{role.key}</span>
    </Badge>
  )
}

export function RolePermissionBadge({ role }: { role: Role }) {
  return (
    <Badge
      variant="secondary"
      className="h-5.5 rounded-md px-1.5 text-[10px] font-normal tabular-nums"
    >
      {role.permissions.length}{" "}
      {role.permissions.length === 1 ? "permission" : "permissions"}
    </Badge>
  )
}
