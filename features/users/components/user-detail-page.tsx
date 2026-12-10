"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowLeftIcon, ShieldCheckIcon, Trash2Icon } from "lucide-react"
import { toast } from "sonner"

import { UserAvatar } from "@/components/data-display/user-avatar"
import { ErrorState } from "@/components/feedback/error-state"
import { PageHeader } from "@/components/layout/page-header"
import { Badge } from "@/components/ui/badge"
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
import { useRole } from "@/features/roles/hooks/use-role"
import { emitNotificationsChanged } from "@/features/notifications"
import { UserDeleteDialog } from "@/features/users/components/user-delete-dialog"
import { UserForm } from "@/features/users/components/user-form"
import { UserStatusActions } from "@/features/users/components/user-status-actions"
import { UserStatusBadge } from "@/features/users/components/user-status-badge"
import { useUser } from "@/features/users/hooks/use-user"
import { useRoleOptions } from "@/features/roles/hooks/use-roles"
import { isDemoUser } from "@/features/users/utils/demo-users"
import { formatDate, formatDateTime } from "@/lib/utils/date"

export function UserDetailPage({ id }: { id: string }) {
  const { user, isLoading, error, refresh } = useUser(id)
  const { role } = useRole(user?.roleId ?? "")
  const { roles } = useRoleOptions()
  const { can } = usePermissions()
  const { user: actor } = useAuth()
  const services = useServices()
  const [deleteOpen, setDeleteOpen] = React.useState(false)

  const canUpdate = can("users.update")
  const canDelete = can("users.delete")
  const isDemo = isDemoUser(id)

  const defaults = React.useMemo(
    () => ({
      name: user?.name ?? "",
      email: user?.email ?? "",
      roleId: user?.roleId ?? "",
      status: user?.status ?? ("active" as const),
    }),
    [user]
  )

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-96 max-w-full" />
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    )
  }

  if (error || !user) {
    return (
      <ErrorState
        title="User not found"
        description={
          error?.message ??
          "This account may have been removed, or the link is incorrect."
        }
        headingLevel="h1"
      />
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={user.name}
        description={`User record ${user.id} in the workspace directory.`}
        actions={
          <Link
            href="/users"
            className={buttonVariants({
              variant: "ghost",
              className: "h-11 sm:h-[var(--control-height)]",
            })}
          >
            <ArrowLeftIcon aria-hidden="true" />
            Back to users
          </Link>
        }
      />

      <Card>
        <CardContent className="flex flex-col gap-5 pt-1 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <UserAvatar
              name={user.name}
              src={user.avatar}
              size="lg"
              className="size-14"
              fallbackClassName="text-base"
            />
            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-lg font-semibold tracking-[-0.01em]">
                  {user.name}
                </h2>
                <UserStatusBadge status={user.status} />
              </div>
              <p className="truncate text-sm text-muted-foreground">
                {user.email}
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge
                  variant="outline"
                  className="h-5.5 rounded-md px-1.5 text-[10px] font-normal"
                >
                  <ShieldCheckIcon aria-hidden="true" />
                  {role?.name ?? "Unknown role"}
                </Badge>
                {role ? (
                  <code className="rounded-md border border-border/70 bg-muted/40 px-1.5 py-0.5 text-[10px] text-muted-foreground">
                    {role.key}
                  </code>
                ) : null}
              </div>
            </div>
          </div>

          <dl className="grid shrink-0 grid-cols-2 gap-x-6 gap-y-3 text-xs sm:text-right">
            <div>
              <dt className="text-muted-foreground">Created</dt>
              <dd className="mt-0.5 font-medium">
                {formatDate(user.createdAt)}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Updated</dt>
              <dd className="mt-0.5 font-medium">
                {formatDateTime(user.updatedAt)}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      {isDemo ? (
        <div className="rounded-xl border border-warning/25 bg-warning/5 px-4 py-3 text-xs leading-5 text-warning">
          Demo sign-in uses fixed credentials. Editing this profile changes the
          directory record, not the demo login.
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Profile details</CardTitle>
            <CardDescription>
              {canUpdate
                ? "Update the account identity, role, or status."
                : "You have read-only access to user records."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {canUpdate ? (
              <UserForm
                variant="edit"
                defaultValues={defaults}
                roles={roles}
                submitLabel="Save changes"
                cancelHref="/users"
                onSubmit={async (values) => {
                  const updated = await services.users.update(user.id, values, {
                    actorId: actor?.id,
                  })

                  emitNotificationsChanged()
                  toast.success(`${updated.name} was updated.`)
                  refresh()
                }}
              />
            ) : (
              <dl className="grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-muted-foreground">Name</dt>
                  <dd className="mt-1 text-sm font-medium">{user.name}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Email</dt>
                  <dd className="mt-1 text-sm">{user.email}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Role</dt>
                  <dd className="mt-1 text-sm">{role?.name ?? "Unknown"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Status</dt>
                  <dd className="mt-1">
                    <UserStatusBadge status={user.status} />
                  </dd>
                </div>
              </dl>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Account status</CardTitle>
              <CardDescription>
                {canUpdate
                  ? "Change access immediately. Every change is recorded."
                  : "Only administrators with users.update can change status."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {canUpdate ? (
                <UserStatusActions user={user} onUpdated={refresh} />
              ) : (
                <UserStatusBadge status={user.status} />
              )}
              <Separator className="my-4" />
              <p className="text-xs leading-5 text-muted-foreground">
                Role changes apply to the directory record. Demo sign-in keeps
                the role from its fixed fixture until you sign in again.
              </p>
            </CardContent>
          </Card>

          {canDelete ? (
            <Card className="border-destructive/20">
              <CardHeader>
                <CardTitle className="text-destructive">Danger zone</CardTitle>
                <CardDescription>
                  Delete this user only after their notifications and audit
                  references are cleared.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  variant="destructive"
                  className="h-11 w-full sm:h-[var(--control-height)]"
                  disabled={isDemo}
                  onClick={() => setDeleteOpen(true)}
                >
                  <Trash2Icon aria-hidden="true" />
                  {isDemo ? "Demo account protected" : "Delete user"}
                </Button>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>

      <UserDeleteDialog
        user={user}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        redirectTo="/users"
      />
    </div>
  )
}
