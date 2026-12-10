import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { getInitials } from "@/lib/utils/date"
import { cn } from "@/lib/utils"

interface UserAvatarProps {
  name: string
  src?: string | null
  size?: "sm" | "default" | "lg"
  className?: string
  fallbackClassName?: string
}

export function UserAvatar({
  name,
  src,
  size = "default",
  className,
  fallbackClassName,
}: UserAvatarProps) {
  return (
    <Avatar size={size} className={cn("shrink-0", className)}>
      {src ? <AvatarImage src={src} alt="" /> : null}
      <AvatarFallback
        className={cn(
          "bg-primary/10 text-xs font-semibold text-primary",
          fallbackClassName
        )}
      >
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  )
}
