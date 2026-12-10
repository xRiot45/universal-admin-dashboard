"use client"

import * as React from "react"
import Link from "next/link"
import { EyeIcon, MoreHorizontalIcon, Trash2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { usePermissions } from "@/features/auth"
import { RoleDeleteDialog } from "@/features/roles/components/role-delete-dialog"
import type { RoleListRow } from "@/features/roles"

interface RoleRowActionsProps {
  row: RoleListRow
  onDeleted?: () => void
}

export function RoleRowActions({ row, onDeleted }: RoleRowActionsProps) {
  const { can } = usePermissions()
  const [deleteOpen, setDeleteOpen] = React.useState(false)
  const canDelete =
    can("roles.delete") &&
    row.role.key.startsWith("custom_") &&
    row.role.key !== "super_admin"

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`Actions for ${row.role.name}`}
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              className="tap-target max-md:size-11"
            />
          }
        >
          <MoreHorizontalIcon aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem
            render={<Link href={`/roles/${row.role.id}`} />}
            className="min-h-10"
          >
            <EyeIcon aria-hidden="true" />
            View role
          </DropdownMenuItem>
          {canDelete ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                className="min-h-10"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2Icon aria-hidden="true" />
                Delete role
              </DropdownMenuItem>
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
      <RoleDeleteDialog
        role={row.role}
        userCount={row.userCount}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onDeleted={onDeleted}
      />
    </>
  )
}
