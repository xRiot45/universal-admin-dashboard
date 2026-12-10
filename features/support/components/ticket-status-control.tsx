"use client"

import * as React from "react"
import { toast } from "sonner"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"
import { useServices } from "@/composition/use-services"
import { useAuth } from "@/features/auth"
import {
  TICKET_STATUS_META,
  TICKET_STATUS_OPTIONS,
} from "@/features/support/config/support-meta"
import type {
  SupportTicket,
  TicketStatus,
} from "@/features/support/types/support.types"

export function TicketStatusControl({
  ticket,
  onUpdated,
}: {
  ticket: SupportTicket
  onUpdated: () => void
}) {
  const services = useServices()
  const { user } = useAuth()
  const [pending, setPending] = React.useState<TicketStatus | null>(null)
  const [isSaving, setIsSaving] = React.useState(false)
  const closed = ticket.status === "closed"

  async function applyStatus(status: TicketStatus) {
    if (!user) {
      return
    }

    setIsSaving(true)

    try {
      await services.support.updateStatus(ticket.id, status, {
        actorId: user.id,
      })
      toast.success(`Ticket moved to ${TICKET_STATUS_META[status].label}.`)
      onUpdated()
    } catch {
      toast.error("The ticket status could not be changed.")
    } finally {
      setIsSaving(false)
      setPending(null)
    }
  }

  function handleChange(value: string | null) {
    if (!value) {
      return
    }

    const next = value as TicketStatus

    if (next === "closed") {
      setPending(next)
      return
    }

    void applyStatus(next)
  }

  return (
    <>
      <div className="grid gap-2">
        <label
          htmlFor="ticket-status"
          className="text-xs font-medium text-muted-foreground"
        >
          Status
        </label>
        <Select
          value={ticket.status}
          onValueChange={handleChange}
          disabled={closed || isSaving}
        >
          <SelectTrigger
            id="ticket-status"
            aria-label="Ticket status"
            className="h-11 w-full"
          >
            <span className="truncate font-medium">
              {TICKET_STATUS_META[ticket.status].label}
            </span>
          </SelectTrigger>
          <SelectContent align="start">
            {TICKET_STATUS_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-[10px] leading-4 text-muted-foreground">
          {closed
            ? "Closed tickets are terminal."
            : "Changes are written to the mock database and audit log."}
        </p>
      </div>

      <AlertDialog
        open={pending === "closed"}
        onOpenChange={(open) => {
          if (!open) {
            setPending(null)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Close this ticket?</AlertDialogTitle>
            <AlertDialogDescription>
              Closed tickets cannot receive new replies or change status. This
              action is recorded in the audit log.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-11 sm:h-[var(--control-height)]">
              Cancel
            </AlertDialogCancel>
            <Button
              variant="destructive"
              className="h-11 sm:h-[var(--control-height)]"
              disabled={isSaving}
              onClick={() => void applyStatus("closed")}
            >
              {isSaving ? "Closing..." : "Close ticket"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
