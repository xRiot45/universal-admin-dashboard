"use client"

import Link from "next/link"
import { ArrowLeftIcon, LockIcon } from "lucide-react"

import { ErrorState } from "@/components/feedback/error-state"
import { PageHeader } from "@/components/layout/page-header"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { usePermissions } from "@/features/auth"
import { TicketMessageList } from "@/features/support/components/ticket-message-list"
import { TicketReplyForm } from "@/features/support/components/ticket-reply-form"
import { TicketStatusControl } from "@/features/support/components/ticket-status-control"
import {
  TicketCategoryBadge,
  TicketPriorityBadge,
  TicketStatusBadge,
} from "@/features/support/components/ticket-badges"
import { useSupportTicket } from "@/features/support/hooks/use-support-ticket"
import { formatDateTime } from "@/lib/utils/date"

export function SupportTicketDetailPage({ id }: { id: string }) {
  const { ticket, isLoading, error, refresh } = useSupportTicket(id)
  const { can } = usePermissions()

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-72" />
        <Skeleton className="h-4 w-96 max-w-full" />
        <Skeleton className="h-48 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    )
  }

  if (error || !ticket) {
    return (
      <ErrorState
        title="Ticket not found"
        description={
          error?.message ??
          "This support ticket may have been removed or the link is incorrect."
        }
        headingLevel="h1"
      />
    )
  }

  const canUpdate = can("support.update")
  const closed = ticket.ticket.status === "closed"

  return (
    <div className="space-y-6">
      <PageHeader
        title={ticket.ticket.subject}
        description={`Support ticket ${ticket.ticket.id} · ${ticket.messageCount} messages`}
        actions={
          <Link
            href="/support"
            className={buttonVariants({
              variant: "ghost",
              className: "h-11 sm:h-[var(--control-height)]",
            })}
          >
            <ArrowLeftIcon aria-hidden="true" />
            Back to support
          </Link>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <TicketStatusBadge status={ticket.ticket.status} />
        <TicketPriorityBadge priority={ticket.ticket.priority} />
        <TicketCategoryBadge category={ticket.ticket.category} />
        <span className="text-xs text-muted-foreground">
          Updated {formatDateTime(ticket.ticket.updatedAt)}
        </span>
      </div>

      {closed ? (
        <div className="flex items-center gap-2 rounded-xl border border-border/70 bg-muted/30 px-4 py-3 text-xs text-muted-foreground">
          <LockIcon aria-hidden="true" className="size-3.5" />
          This ticket is closed. Replies and status changes are disabled.
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Conversation</CardTitle>
              <CardDescription>
                Messages are shown oldest first.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <TicketMessageList messages={ticket.messages} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Reply</CardTitle>
              <CardDescription>
                {canUpdate
                  ? closed
                    ? "Closed tickets cannot receive replies."
                    : "Add a public reply to this ticket."
                  : "Your role can view this ticket but not reply."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {canUpdate && !closed ? (
                <TicketReplyForm
                  ticketId={ticket.ticket.id}
                  onReplied={refresh}
                />
              ) : (
                <p className="text-xs text-muted-foreground">
                  {closed
                    ? "This conversation is finished."
                    : "A support operator with support.update can reply."}
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Status</CardTitle>
              <CardDescription>
                {canUpdate
                  ? "Change the ticket state. Closing is terminal."
                  : "Only support operators can change status."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {canUpdate ? (
                <TicketStatusControl
                  ticket={ticket.ticket}
                  onUpdated={refresh}
                />
              ) : (
                <TicketStatusBadge status={ticket.ticket.status} />
              )}
              <div className="border-t border-border/70 pt-3">
                <p className="text-xs font-medium">Requested by</p>
                <p className="mt-1 text-sm">{ticket.requester.name}</p>
                <p className="text-[10px] text-muted-foreground">
                  {ticket.requester.email}
                </p>
                <p className="mt-3 text-xs font-medium">Assignee</p>
                <p className="mt-1 text-sm">
                  {ticket.assignee?.name ?? "Unassigned"}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Ticket details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-3 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Created</dt>
                  <dd className="font-medium">
                    {formatDateTime(ticket.ticket.createdAt)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Updated</dt>
                  <dd className="font-medium">
                    {formatDateTime(ticket.ticket.updatedAt)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Ticket ID</dt>
                  <dd>
                    <Badge
                      variant="outline"
                      className="h-5 rounded-md px-1.5 font-mono text-[10px] font-normal"
                    >
                      {ticket.ticket.id}
                    </Badge>
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
