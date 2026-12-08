import {
  BellIcon,
  ChartLineIcon,
  CreditCardIcon,
  FileTextIcon,
  FolderClosedIcon,
  LayoutDashboardIcon,
  LifeBuoyIcon,
  ScrollTextIcon,
  SettingsIcon,
  ShieldCheckIcon,
  UsersIcon,
} from "lucide-react"

import type { NavigationIconName } from "@/composition/registries/navigation.registry"
import { cn } from "@/lib/utils"

interface NavIconProps {
  name: NavigationIconName
  className?: string
}

export function NavIcon({ name, className }: NavIconProps) {
  const props = {
    "aria-hidden": true,
    className: cn("size-4", className),
    strokeWidth: 1.8,
  } as const

  switch (name) {
    case "layout-dashboard":
      return <LayoutDashboardIcon {...props} />
    case "users":
      return <UsersIcon {...props} />
    case "shield-check":
      return <ShieldCheckIcon {...props} />
    case "chart-line":
      return <ChartLineIcon {...props} />
    case "file-text":
      return <FileTextIcon {...props} />
    case "folder-closed":
      return <FolderClosedIcon {...props} />
    case "credit-card":
      return <CreditCardIcon {...props} />
    case "scroll-text":
      return <ScrollTextIcon {...props} />
    case "life-buoy":
      return <LifeBuoyIcon {...props} />
    case "bell":
      return <BellIcon {...props} />
    case "settings":
      return <SettingsIcon {...props} />
  }
}
