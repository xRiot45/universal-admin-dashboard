"use client"

import * as React from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { useServices } from "@/composition/use-services"
import { useAuth } from "@/features/auth"
import { emitNotificationsChanged } from "@/features/notifications"
import { USER_STATUS_OPTIONS } from "@/features/users/components/user-status-badge"
import type { User, UserStatus } from "@/features/users"

interface UserStatusActionsProps {
  user: User
  onUpdated: () => void
}

export function UserStatusActions({ user, onUpdated }: UserStatusActionsProps) {
  const services = useServices()
  const { user: actor } = useAuth()
  const [pending, setPending] = React.useState<UserStatus | null>(null)

  async function changeStatus(status: UserStatus) {
    if (status === user.status) {
      return
    }

    setPending(status)

    try {
      await services.users.setStatus(user.id, status, { actorId: actor?.id })
      toast.success(`${user.name} is now ${status}.`)
      emitNotificationsChanged()
      onUpdated()
    } catch {
      toast.error("The status could not be changed.")
    } finally {
      setPending(null)
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {USER_STATUS_OPTIONS.map((option) => (
        <Button
          key={option.value}
          variant={user.status === option.value ? "secondary" : "outline"}
          size="sm"
          className="h-11 sm:h-9"
          aria-pressed={user.status === option.value}
          disabled={pending !== null}
          onClick={() => changeStatus(option.value)}
        >
          {pending === option.value ? "Saving..." : option.label}
        </Button>
      ))}
    </div>
  )
}
