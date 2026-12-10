"use client"

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { AuditActionBadge } from "@/features/audit-logs/components/audit-action-badge"
import type { AuditLog } from "@/features/audit-logs/types/audit-log.types"
import type { UserOption } from "@/features/users/hooks/use-user-options"
import { formatDateTime } from "@/lib/utils/date"

export function AuditLogDetailSheet({
  log,
  actor,
  onOpenChange,
}: {
  log: AuditLog | null
  actor?: UserOption
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Sheet open={Boolean(log)} onOpenChange={onOpenChange}>
      <SheetContent className="overflow-y-auto sm:max-w-lg">
        {log ? (
          <>
            <SheetHeader>
              <SheetTitle>Audit entry</SheetTitle>
              <SheetDescription>
                Read-only workspace change record.
              </SheetDescription>
            </SheetHeader>

            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                  Summary
                </p>
                <p className="mt-1 text-sm leading-6">{log.summary}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <AuditActionBadge action={log.action} />
                <span className="font-mono text-[10px] text-muted-foreground">
                  {log.action}
                </span>
              </div>

              <dl className="grid gap-3 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">Actor</dt>
                  <dd className="mt-0.5 font-medium">
                    {actor?.name ?? log.actorId}
                  </dd>
                  {actor ? (
                    <dd className="text-[10px] text-muted-foreground">
                      {actor.email}
                    </dd>
                  ) : null}
                </div>
                <div>
                  <dt className="text-muted-foreground">Timestamp</dt>
                  <dd className="mt-0.5 font-medium">
                    {formatDateTime(log.createdAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Entity</dt>
                  <dd className="mt-0.5 font-medium">{log.entityType}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Entity ID</dt>
                  <dd className="mt-0.5 font-mono text-[10px]">
                    {log.entityId}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Mock IP</dt>
                  <dd className="mt-0.5 font-mono text-[10px]">
                    {log.ipAddress ?? "Not recorded"}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Log ID</dt>
                  <dd className="mt-0.5 font-mono text-[10px]">{log.id}</dd>
                </div>
              </dl>

              <div>
                <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                  Metadata
                </p>
                <pre className="mt-1 max-h-64 overflow-auto rounded-lg border border-border/70 bg-muted/25 p-3 text-[11px] leading-5 whitespace-pre-wrap">
                  {log.metadata
                    ? JSON.stringify(log.metadata, null, 2)
                    : "No metadata recorded."}
                </pre>
              </div>

              <p className="rounded-lg border border-info/25 bg-info/5 px-3 py-2 text-[11px] leading-5 text-info">
                The IP address is a deterministic mock value. It is not a
                request IP.
              </p>
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
