import {
  BellIcon,
  CreditCardIcon,
  LifeBuoyIcon,
  SettingsIcon,
  ShieldIcon,
  UserIcon,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

import type { NotificationCategory } from "../types/notification.types"

export const NOTIFICATION_CATEGORY_META: Record<
  NotificationCategory,
  { label: string; icon: LucideIcon }
> = {
  system: { label: "System", icon: SettingsIcon },
  account: { label: "Account", icon: UserIcon },
  billing: { label: "Billing", icon: CreditCardIcon },
  security: { label: "Security", icon: ShieldIcon },
  support: { label: "Support", icon: LifeBuoyIcon },
}

export const NOTIFICATION_CATEGORY_OPTIONS: {
  value: NotificationCategory
  label: string
}[] = (
  Object.entries(NOTIFICATION_CATEGORY_META) as [
    NotificationCategory,
    { label: string; icon: LucideIcon },
  ][]
).map(([value, meta]) => ({ value, label: meta.label }))

export const NOTIFICATION_EMPTY_ICON = BellIcon
