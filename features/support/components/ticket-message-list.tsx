"use client"

import { useAuth } from "@/features/auth"
import type { SupportTicketMessageView } from "@/features/support/types/support.types"
import { formatDateTime } from "@/lib/utils/date"
import { cn } from "@/lib/utils"

export function TicketMessageList({
  messages,
}: {
  messages: SupportTicketMessageView[]
}) {
  const { user } = useAuth()

  if (messages.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No messages have been added yet.
      </p>
    )
  }

  return (
    <ol className="space-y-4">
      {messages.map(({ message, author }) => {
        const own = user?.id === author.id

        return (
          <li
            key={message.id}
            className={cn(
              "rounded-xl border p-3.5",
              own
                ? "border-primary/20 bg-primary/5"
                : "border-border/70 bg-muted/15"
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-background text-[10px] font-semibold text-muted-foreground ring-1 ring-border/70">
                  {author.name.slice(0, 2).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium">
                    {author.name}
                    {own ? (
                      <span className="ml-1 text-[9px] font-normal text-muted-foreground">
                        (you)
                      </span>
                    ) : null}
                  </p>
                  <p className="truncate text-[10px] text-muted-foreground">
                    {author.email}
                  </p>
                </div>
              </div>
              <time
                dateTime={message.createdAt}
                className="text-[10px] text-muted-foreground"
              >
                {formatDateTime(message.createdAt)}
              </time>
            </div>
            <p className="mt-2.5 text-sm leading-6 whitespace-pre-wrap">
              {message.body}
            </p>
          </li>
        )
      })}
    </ol>
  )
}
