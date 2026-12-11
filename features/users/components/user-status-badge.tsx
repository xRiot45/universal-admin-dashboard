import { Badge } from "@/components/ui/badge"
import type { UserStatus } from "@/features/users"

const STATUS_LABELS: Record<UserStatus, string> = {
  active: "Active",
  inactive: "Inactive",
  invited: "Invited",
  suspended: "Suspended",
}

export { STATUS_LABELS as USER_STATUS_LABELS }

const STATUS_VARIANTS: Record<
  UserStatus,
  "success" | "secondary" | "info" | "warning"
> = {
  active: "success",
  inactive: "secondary",
  invited: "info",
  suspended: "warning",
}

export function UserStatusBadge({ status }: { status: UserStatus }) {
  return (
    <Badge
      variant={STATUS_VARIANTS[status]}
      className="h-5.5 rounded-md px-1.5 text-[10px] font-medium"
    >
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full bg-current opacity-70"
      />
      {STATUS_LABELS[status]}
    </Badge>
  )
}

export const USER_STATUS_OPTIONS: { value: UserStatus; label: string }[] = [
  { value: "active", label: STATUS_LABELS.active },
  { value: "inactive", label: STATUS_LABELS.inactive },
  { value: "invited", label: STATUS_LABELS.invited },
  { value: "suspended", label: STATUS_LABELS.suspended },
]
