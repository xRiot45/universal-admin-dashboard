"use client"

import { MonitorIcon, ShieldCheckIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import type { AuthSession } from "@/features/auth"
import { formatDateTime } from "@/lib/utils/date"

export function ActiveSessions({ session }: { session: AuthSession | null }) {
  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3 rounded-lg border border-border/70 bg-muted/20 px-3 py-3">
        <div className="flex items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
            <MonitorIcon aria-hidden="true" className="size-4" />
          </span>
          <div>
            <p className="text-sm font-medium">This browser</p>
            <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">
              {session
                ? `Signed in ${formatDateTime(session.issuedAt)}`
                : "No active session"}
            </p>
          </div>
        </div>
        <Badge
          variant="success"
          className="h-5 gap-1 rounded-md px-1.5 text-[10px] font-normal"
        >
          <ShieldCheckIcon aria-hidden="true" className="size-2.5" />
          Current
        </Badge>
      </div>
      <Separator />
      <p className="text-xs leading-5 text-muted-foreground">
        {session
          ? `Expires ${formatDateTime(session.expiresAt)}. Only this session is tracked in the demo.`
          : "Session details appear after sign-in."}
      </p>
    </div>
  )
}
