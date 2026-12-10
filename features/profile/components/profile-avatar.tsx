"use client"

import { UserAvatar } from "@/components/data-display/user-avatar"

interface ProfileAvatarProps {
  name: string
  src?: string | null
  size?: "default" | "lg"
}

export function ProfileAvatar({ name, src, size = "lg" }: ProfileAvatarProps) {
  return (
    <UserAvatar
      name={name}
      src={src}
      size={size}
      className={size === "lg" ? "size-16" : undefined}
      fallbackClassName={size === "lg" ? "text-lg" : undefined}
    />
  )
}
