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
import { UserDeleteDialog } from "@/features/users/components/user-delete-dialog"
import type { User } from "@/features/users"

interface UserRowActionsProps {
  user: User
  onDeleted?: () => void
}

export function UserRowActions({ user, onDeleted }: UserRowActionsProps) {
  const { can } = usePermissions()
  const [deleteOpen, setDeleteOpen] = React.useState(false)
  const canDelete = can("users.delete")

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`Actions for ${user.name}`}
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
            render={<Link href={`/users/${user.id}`} />}
            className="min-h-10"
          >
            <EyeIcon aria-hidden="true" />
            View details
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
                Delete user
              </DropdownMenuItem>
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
      <UserDeleteDialog
        user={user}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onDeleted={onDeleted}
      />
    </>
  )
}
