"use client"

import Link from "next/link"
import { createColumnHelper } from "@tanstack/react-table"

import { UserAvatar } from "@/components/data-display/user-avatar"
import type {
  DataTableColumn,
  DataTableFeatures,
} from "@/components/data-table/data-table"
import { Badge } from "@/components/ui/badge"
import { UserRowActions } from "@/features/users/components/user-row-actions"
import { UserStatusBadge } from "@/features/users/components/user-status-badge"
import type { Role } from "@/features/roles"
import type { User } from "@/features/users"
import { formatDate } from "@/lib/utils/date"

const helper = createColumnHelper<DataTableFeatures, User>()

export function createUserColumns(
  roles: Role[],
  onDeleted: () => void
): DataTableColumn<User>[] {
  const rolesById = new Map(roles.map((role) => [role.id, role]))

  return [
    helper.accessor("name", {
      header: "User",
      cell: ({ row }) => {
        const user = row.original

        return (
          <div className="flex min-w-0 items-center gap-2.5">
            <UserAvatar name={user.name} src={user.avatar} size="sm" />
            <div className="min-w-0">
              <Link
                href={`/users/${user.id}`}
                className="block max-w-52 truncate text-sm font-medium text-foreground underline-offset-2 hover:underline focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                {user.name}
              </Link>
              <span className="block text-[11px] text-muted-foreground">
                {user.id}
              </span>
            </div>
          </div>
        )
      },
    }),
    helper.accessor("email", {
      header: "Email",
      cell: ({ getValue }) => (
        <span className="block max-w-56 truncate text-sm text-muted-foreground">
          {getValue()}
        </span>
      ),
    }),
    helper.display({
      id: "role",
      header: "Role",
      cell: ({ row }) => {
        const role = rolesById.get(row.original.roleId)

        return role ? (
          <Badge
            variant="outline"
            className="h-5.5 rounded-md px-1.5 text-[10px] font-normal"
          >
            {role.name}
          </Badge>
        ) : (
          <span className="text-xs text-muted-foreground">Unknown role</span>
        )
      },
    }),
    helper.accessor("status", {
      header: "Status",
      cell: ({ getValue }) => <UserStatusBadge status={getValue()} />,
    }),
    helper.accessor("createdAt", {
      header: "Created",
      cell: ({ getValue }) => (
        <span className="text-xs whitespace-nowrap text-muted-foreground">
          {formatDate(getValue())}
        </span>
      ),
    }),
    helper.display({
      id: "actions",
      header: "Actions",
      enableSorting: false,
      meta: { align: "right" },
      cell: ({ row }) => (
        <div className="flex justify-end">
          <UserRowActions user={row.original} onDeleted={onDeleted} />
        </div>
      ),
    }),
  ]
}
