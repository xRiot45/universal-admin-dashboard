"use client"

import { createColumnHelper } from "@tanstack/react-table"
import Link from "next/link"

import type {
  DataTableColumn,
  DataTableFeatures,
} from "@/components/data-table/data-table"
import type { SupportTicketListRow } from "@/features/support/types/support.types"
import { formatDate, formatRelativeTime } from "@/lib/utils/date"
import {
  TicketCategoryBadge,
  TicketPriorityBadge,
  TicketStatusBadge,
} from "@/features/support/components/ticket-badges"
import {
  TICKET_CATEGORY_LABELS,
  TICKET_PRIORITY_META,
  TICKET_STATUS_META,
} from "@/features/support/config/support-meta"

const helper = createColumnHelper<DataTableFeatures, SupportTicketListRow>()

export function createSupportTicketColumns(): DataTableColumn<SupportTicketListRow>[] {
  return [
    helper.accessor((row) => row.ticket.subject, {
      id: "subject",
      header: "Ticket",
      size: 240,
      meta: {
        exportLabel: "Ticket",
        exportValue: (row) => `${row.ticket.id}: ${row.ticket.subject}`,
      },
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
      size: 160,
      enableSorting: false,
      meta: {
        exportLabel: "Requester",
        exportValue: (row) => row.requester.name,
      },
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
    helper.accessor((row) => row.assignee?.name ?? "Unassigned", {
      id: "assignee",
      header: "Assignee",
      size: 150,
      enableSorting: false,
      meta: {
        exportLabel: "Assignee",
        exportValue: (row) => row.assignee?.name ?? "Unassigned",
      },
      cell: ({ row }) => (
        <span className="block max-w-36 truncate text-xs text-muted-foreground">
          {row.original.assignee?.name ?? "Unassigned"}
        </span>
      ),
    }),
    helper.accessor((row) => row.ticket.status, {
      id: "status",
      header: "Status",
      size: 110,
      meta: {
        exportLabel: "Status",
        exportValue: (row) => TICKET_STATUS_META[row.ticket.status].label,
      },
      cell: ({ row }) => (
        <TicketStatusBadge status={row.original.ticket.status} />
      ),
    }),
    helper.accessor((row) => row.ticket.priority, {
      id: "priority",
      header: "Priority",
      size: 100,
      meta: {
        exportLabel: "Priority",
        exportValue: (row) => TICKET_PRIORITY_META[row.ticket.priority].label,
      },
      cell: ({ row }) => (
        <TicketPriorityBadge priority={row.original.ticket.priority} />
      ),
    }),
    helper.accessor((row) => row.ticket.category, {
      id: "category",
      header: "Category",
      size: 110,
      enableSorting: false,
      meta: {
        exportLabel: "Category",
        exportValue: (row) => TICKET_CATEGORY_LABELS[row.ticket.category],
      },
      cell: ({ row }) => (
        <TicketCategoryBadge category={row.original.ticket.category} />
      ),
    }),
    helper.accessor((row) => row.ticket.updatedAt, {
      id: "updatedAt",
      header: "Updated",
      size: 120,
      meta: {
        exportLabel: "Updated",
        exportValue: (row) => formatDate(row.ticket.updatedAt),
      },
      cell: ({ getValue }) => (
        <span className="text-xs whitespace-nowrap text-muted-foreground">
          {formatRelativeTime(getValue())}
        </span>
      ),
    }),
    helper.display({
      id: "actions",
      header: "Actions",
      size: 80,
      enableSorting: false,
      enableHiding: false,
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
