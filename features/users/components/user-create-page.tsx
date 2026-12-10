"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import { toast } from "sonner"

import { ErrorState } from "@/components/feedback/error-state"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useServices } from "@/composition/use-services"
import { useAuth } from "@/features/auth"
import { emitNotificationsChanged } from "@/features/notifications"
import { useRoleOptions } from "@/features/roles"
import { UserForm } from "@/features/users/components/user-form"

export function UserCreatePage() {
  const services = useServices()
  const { user: actor } = useAuth()
  const router = useRouter()
  const { roles, isLoading, error } = useRoleOptions()
  const defaults = React.useMemo(
    () => ({
      name: "",
      email: "",
      roleId:
        roles.find((role) => role.key === "staff")?.id ?? roles[0]?.id ?? "",
      status: "active" as const,
    }),
    [roles]
  )

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-52" />
        <Skeleton className="h-4 w-96 max-w-full" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    )
  }

  if (error) {
    return (
      <ErrorState
        title="The form could not load"
        description={error.message}
        headingLevel="h1"
      />
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Create user"
        description="Add a person to the workspace and assign the role that defines their access."
        actions={
          <Button
            variant="ghost"
            className="h-11 sm:h-[var(--control-height)]"
            onClick={() => router.push("/users")}
          >
            <ArrowLeftIcon aria-hidden="true" />
            Back to users
          </Button>
        }
      />

      <Card className="max-w-3xl">
        <CardContent className="pt-1">
          <UserForm
            variant="create"
            defaultValues={defaults}
            roles={roles}
            submitLabel="Create user"
            cancelHref="/users"
            onSubmit={async (values) => {
              const created = await services.users.create(values, {
                actorId: actor?.id,
              })

              emitNotificationsChanged()
              toast.success(`${created.name} was added to the workspace.`)
              router.push(`/users/${created.id}`)
            }}
          />
        </CardContent>
      </Card>
    </div>
  )
}
