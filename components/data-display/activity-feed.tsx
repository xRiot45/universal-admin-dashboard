"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { formatDateTime } from "@/features/dashboard/utils/format"

interface ActivityItem {
  id: string
  actorName: string
  action: string
  target: string
  createdAt: string
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/)
  return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase()
}

export function ActivityFeed({ items }: { items: ActivityItem[] }) {
  return (
    <ul className="divide-y divide-border/60">
      {items.map((item) => (
        <li
          key={item.id}
          className="flex gap-3 px-4 py-3 first:pt-1 last:pb-1 sm:px-5"
        >
          <Avatar size="sm" className="mt-0.5 size-7 shrink-0">
            <AvatarFallback className="bg-muted text-[10px] font-semibold text-muted-foreground">
              {getInitials(item.actorName)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="text-xs leading-5 text-muted-foreground">
              <span className="font-medium text-foreground">
                {item.actorName}
              </span>{" "}
              {item.action}{" "}
              <span className="font-medium text-foreground">{item.target}</span>
            </p>
            <time
              dateTime={item.createdAt}
              className="mt-0.5 block text-[10px] text-muted-foreground"
            >
              {formatDateTime(item.createdAt)}
            </time>
          </div>
        </li>
      ))}
    </ul>
  )
}
