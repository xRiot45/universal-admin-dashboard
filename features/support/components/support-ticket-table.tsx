"use client"

import { createColumnHelper } from "@tanstack/react-table"
import Link from "next/link"

import type {
  DataTableColumn,
  DataTableFeatures,
} from "@/components/data-table/data-table"
import type { SupportTicketListRow } from "@/features/support/types/support.types"
import { formatRelativeTime } from "@/lib/utils/date"
import {
  TicketCategoryBadge,
  TicketPriorityBadge,
  TicketStatusBadge,
} from "@/features/support/components/ticket-badges"

const helper = createColumnHelper<DataTableFeatures, SupportTicketListRow>()

export function createSupportTicketColumns(): DataTableColumn<SupportTicketListRow>[] {
  return [
    helper.accessor((row) => row.ticket.subject, {
      id: "subject",
      header: "Ticket",
      cell: ({ row }) => (
        <div className="min-w-0">
          <Link
            href={`/support/${row.original.ticket.id}`}
            className="block max-w-64 truncate text-sm font-medium underline-offset-2 hover:underline"
          >
            {row.original.ticket.subject}
          </Link>
          <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
            {row.original.ticket.id} · {row.original.messageCount} messages
          </p>
        </div>
      ),
    }),
    helper.accessor((row) => row.requester.name, {
      id: "requester",
      header: "Requester",
      enableSorting: false,
      cell: ({ row }) => (
        <div className="min-w-0">
          <p className="truncate text-xs font-medium">
            {row.original.requester.name}
          </p>
          <p className="truncate text-[10px] text-muted-foreground">
            {row.original.requester.email}
          </p>
        </div>
      ),
    }),
    helper.accessor((row) => row.ticket.status, {
      id: "status",
      header: "Status",
      cell: ({ row }) => (
        <TicketStatusBadge status={row.original.ticket.status} />
      ),
    }),
    helper.accessor((row) => row.ticket.priority, {
      id: "priority",
      header: "Priority",
      cell: ({ row }) => (
        <TicketPriorityBadge priority={row.original.ticket.priority} />
      ),
    }),
    helper.accessor((row) => row.ticket.category, {
      id: "category",
      header: "Category",
      enableSorting: false,
      cell: ({ row }) => (
        <TicketCategoryBadge category={row.original.ticket.category} />
      ),
    }),
    helper.accessor((row) => row.ticket.updatedAt, {
      id: "updatedAt",
      header: "Updated",
      cell: ({ getValue }) => (
        <span className="text-xs whitespace-nowrap text-muted-foreground">
          {formatRelativeTime(getValue())}
        </span>
      ),
    }),
    helper.display({
      id: "actions",
      header: "Actions",
      enableSorting: false,
      meta: { align: "right" },
      cell: ({ row }) => (
        <div className="flex justify-end">
          <Link
            href={`/support/${row.original.ticket.id}`}
            className="inline-flex h-8 items-center rounded-md px-2 text-xs text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            View
          </Link>
        </div>
      ),
    }),
  ]
}
