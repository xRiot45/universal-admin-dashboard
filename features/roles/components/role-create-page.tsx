"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useServices } from "@/composition/use-services"
import { useAuth } from "@/features/auth"
import { emitNotificationsChanged } from "@/features/notifications"
import { RoleForm } from "@/features/roles/components/role-form"
import type { Permission } from "@/features/roles"

const CREATE_DEFAULTS = {
  name: "",
  description: "",
  permissions: ["dashboard.read"] as Permission[],
}

export function RoleCreatePage() {
  const services = useServices()
  const { user: actor } = useAuth()
  const router = useRouter()

  return (
    <div className="space-y-6">
      <PageHeader
        title="Create role"
        description="Name the role and choose the permissions it grants. The role key is generated for you."
        actions={
          <Button
            variant="ghost"
            className="h-11 sm:h-[var(--control-height)]"
            onClick={() => router.push("/roles")}
          >
            <ArrowLeftIcon aria-hidden="true" />
            Back to roles
          </Button>
        }
      />

      <Card className="max-w-4xl">
        <CardContent className="pt-1">
          <RoleForm
            variant="create"
            defaultValues={CREATE_DEFAULTS}
            submitLabel="Create role"
            cancelHref="/roles"
            onSubmit={async (values) => {
              const created = await services.roles.createCustomRole(values, {
                actorId: actor?.id,
              })

              emitNotificationsChanged()
              toast.success(
                `${created.name} was created with key ${created.key}.`
              )
              router.push(`/roles/${created.id}`)
            }}
          />
        </CardContent>
      </Card>
    </div>
  )
}
