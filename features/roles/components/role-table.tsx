"use client"

import Link from "next/link"
import { createColumnHelper } from "@tanstack/react-table"
import { LockIcon } from "lucide-react"

import type {
  DataTableColumn,
  DataTableFeatures,
} from "@/components/data-table/data-table"
import { Badge } from "@/components/ui/badge"
import {
  RoleKeyBadge,
  RolePermissionBadge,
} from "@/features/roles/components/role-permission-badge"
import { RoleRowActions } from "@/features/roles/components/role-row-actions"
import type { RoleListRow } from "@/features/roles"
import { formatDate } from "@/lib/utils/date"

const helper = createColumnHelper<DataTableFeatures, RoleListRow>()

export function createRoleColumns(
  onDeleted: () => void
): DataTableColumn<RoleListRow>[] {
  return [
    helper.accessor((row) => row.role.name, {
      id: "name",
      header: "Role",
      cell: ({ row }) => (
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Link
              href={`/roles/${row.original.role.id}`}
              className="block max-w-52 truncate text-sm font-medium underline-offset-2 hover:underline focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              {row.original.role.name}
            </Link>
            {row.original.role.key === "super_admin" ? (
              <Badge
                variant="secondary"
                className="h-5 gap-1 rounded-md px-1.5 text-[10px] font-normal"
              >
                <LockIcon aria-hidden="true" className="size-2.5" />
                Immutable
              </Badge>
            ) : null}
          </div>
          <p className="mt-0.5 max-w-64 truncate text-[11px] text-muted-foreground">
            {row.original.role.description || "No description"}
          </p>
        </div>
      ),
    }),
    helper.accessor((row) => row.role.key, {
      id: "key",
      header: "Key",
      enableSorting: false,
      cell: ({ row }) => <RoleKeyBadge role={row.original.role} />,
    }),
    helper.accessor((row) => row.userCount, {
      id: "users",
      header: "Users",
      enableSorting: false,
      meta: { align: "right" },
      cell: ({ row }) =>
        row.original.userCount > 0 ? (
          <Link
            href={`/users?roleId=${row.original.role.id}`}
            className="text-xs font-medium tabular-nums underline-offset-2 hover:underline"
          >
            {row.original.userCount}
          </Link>
        ) : (
          <span className="text-xs text-muted-foreground tabular-nums">0</span>
        ),
    }),
    helper.accessor((row) => row.role.permissions.length, {
      id: "permissions",
      header: "Permissions",
      enableSorting: false,
      cell: ({ row }) => <RolePermissionBadge role={row.original.role} />,
    }),
    helper.accessor((row) => row.role.updatedAt, {
      id: "updatedAt",
      header: "Updated",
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
          <RoleRowActions row={row.original} onDeleted={onDeleted} />
        </div>
      ),
    }),
  ]
}
