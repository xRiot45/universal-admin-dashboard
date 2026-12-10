"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowLeftIcon, LockIcon, Trash2Icon, UsersIcon } from "lucide-react"
import { toast } from "sonner"

import { ErrorState } from "@/components/feedback/error-state"
import { PageHeader } from "@/components/layout/page-header"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { useServices } from "@/composition/use-services"
import { useAuth, usePermissions } from "@/features/auth"
import { emitNotificationsChanged } from "@/features/notifications"
import { PermissionMatrix } from "@/features/roles/components/permission-matrix"
import { RoleDeleteDialog } from "@/features/roles/components/role-delete-dialog"
import { RoleForm } from "@/features/roles/components/role-form"
import { RoleKeyBadge } from "@/features/roles/components/role-permission-badge"
import { useRole } from "@/features/roles/hooks/use-role"
import type { Permission } from "@/features/roles"
import { formatDateTime } from "@/lib/utils/date"

export function RoleDetailPage({ id }: { id: string }) {
  const { role, userCount, isLoading, error, refresh } = useRole(id)
  const { can } = usePermissions()
  const { user: actor } = useAuth()
  const services = useServices()
  const [deleteOpen, setDeleteOpen] = React.useState(false)

  const isSuperAdmin = role?.key === "super_admin"
  const isCustom = role?.key.startsWith("custom_") ?? false
  const canUpdate = can("roles.update") && !isSuperAdmin
  const canDelete = can("roles.delete") && isCustom && userCount === 0

  const defaults = React.useMemo(
    () => ({
      name: role?.name ?? "",
      description: role?.description ?? "",
      permissions: (role?.permissions ?? []) as Permission[],
    }),
    [role]
  )

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-96 max-w-full" />
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    )
  }

  if (error || !role) {
    return (
      <ErrorState
        title="Role not found"
        description={
          error?.message ??
          "This role may have been removed, or the link is incorrect."
        }
        headingLevel="h1"
      />
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={role.name}
        description={role.description || "No description for this role."}
        actions={
          <Link
            href="/roles"
            className={buttonVariants({
              variant: "ghost",
              className: "h-11 sm:h-[var(--control-height)]",
            })}
          >
            <ArrowLeftIcon aria-hidden="true" />
            Back to roles
          </Link>
        }
      />

      <Card>
        <CardContent className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold tracking-[-0.01em]">
                {role.name}
              </h2>
              <RoleKeyBadge role={role} />
              {isSuperAdmin ? (
                <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                  <LockIcon aria-hidden="true" className="size-3" />
                  Immutable role
                </span>
              ) : null}
            </div>
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
              {role.description || "No description for this role."}
            </p>
          </div>
          <dl className="grid shrink-0 grid-cols-2 gap-x-6 gap-y-3 text-xs sm:text-right">
            <div>
              <dt className="text-muted-foreground">Assigned users</dt>
              <dd className="mt-0.5 font-medium tabular-nums">{userCount}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Permissions</dt>
              <dd className="mt-0.5 font-medium tabular-nums">
                {role.permissions.length}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-muted-foreground">Updated</dt>
              <dd className="mt-0.5 font-medium">
                {formatDateTime(role.updatedAt)}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      {isSuperAdmin ? (
        <div className="rounded-xl border border-warning/25 bg-warning/5 px-4 py-3 text-xs leading-5 text-warning">
          Super Admin is immutable so the workspace cannot lose its final
          administrative path. Its permissions cannot be edited or removed.
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Role definition</CardTitle>
            <CardDescription>
              {canUpdate
                ? "Edit the name, description, and permission set."
                : "You have read-only access to this role."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {canUpdate ? (
              <RoleForm
                variant="edit"
                defaultValues={defaults}
                roleKey={role.key}
                submitLabel="Save changes"
                cancelHref="/roles"
                onSubmit={async (values) => {
                  const updated = await services.roles.update(role.id, values, {
                    actorId: actor?.id,
                  })

                  emitNotificationsChanged()
                  toast.success(`${updated.name} was updated.`)
                  refresh()
                }}
              />
            ) : (
              <div className="space-y-4">
                <dl className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-muted-foreground">Name</dt>
                    <dd className="mt-1 text-sm font-medium">{role.name}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Key</dt>
                    <dd className="mt-1">
                      <RoleKeyBadge role={role} />
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-muted-foreground">
                      Description
                    </dt>
                    <dd className="mt-1 text-sm">
                      {role.description || "No description"}
                    </dd>
                  </div>
                </dl>
                <Separator />
                <PermissionMatrix
                  value={role.permissions}
                  onChange={() => undefined}
                  disabled
                  idPrefix={`readonly-${role.id}`}
                />
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Assigned users</CardTitle>
              <CardDescription>
                Role assignment happens from the user form.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-2xl font-semibold tabular-nums">{userCount}</p>
              <Link
                href={`/users?roleId=${role.id}`}
                className={buttonVariants({
                  variant: "outline",
                  size: "sm",
                  className: "h-11 sm:h-[var(--control-height-sm)]",
                })}
              >
                <UsersIcon aria-hidden="true" />
                View assigned users
              </Link>
              <p className="text-xs leading-5 text-muted-foreground">
                Demo sign-in keeps its fixed role until you sign in again, even
                after this role changes.
              </p>
            </CardContent>
          </Card>

          {isCustom && can("roles.delete") ? (
            <Card className="border-destructive/20">
              <CardHeader>
                <CardTitle className="text-destructive">Danger zone</CardTitle>
                <CardDescription>
                  Delete this custom role only when no users are assigned.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  variant="destructive"
                  className="h-11 w-full sm:h-[var(--control-height)]"
                  disabled={!canDelete}
                  onClick={() => setDeleteOpen(true)}
                >
                  <Trash2Icon aria-hidden="true" />
                  {userCount > 0 ? "Reassign users first" : "Delete role"}
                </Button>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>

      <RoleDeleteDialog
        role={role}
        userCount={userCount}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        redirectTo="/roles"
      />
    </div>
  )
}
