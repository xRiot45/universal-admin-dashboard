"use client"

import { createColumnHelper } from "@tanstack/react-table"
import { EyeIcon } from "lucide-react"

import type {
  DataTableColumn,
  DataTableFeatures,
} from "@/components/data-table/data-table"
import { Button } from "@/components/ui/button"
import { AuditActionBadge } from "@/features/audit-logs/components/audit-action-badge"
import type { AuditLog } from "@/features/audit-logs/types/audit-log.types"
import type { UserOption } from "@/features/users/hooks/use-user-options"
import { formatDateTime } from "@/lib/utils/date"

const helper = createColumnHelper<DataTableFeatures, AuditLog>()

export function createAuditLogColumns(
  userById: Map<string, UserOption>,
  onView: (log: AuditLog) => void
): DataTableColumn<AuditLog>[] {
  return [
    helper.accessor("createdAt", {
      header: "Time",
      cell: ({ getValue }) => (
        <span className="text-xs whitespace-nowrap text-muted-foreground">
          {formatDateTime(getValue())}
        </span>
      ),
    }),
    helper.accessor("actorId", {
      header: "Actor",
      cell: ({ getValue }) => (
        <span className="text-xs font-medium">
          {userById.get(getValue())?.name ?? getValue()}
        </span>
      ),
    }),
    helper.accessor("action", {
      header: "Action",
      cell: ({ getValue }) => <AuditActionBadge action={getValue()} />,
    }),
    helper.accessor("entityId", {
      header: "Entity",
      cell: ({ row }) => (
        <div className="min-w-0">
          <p className="text-xs font-medium">{row.original.entityType}</p>
          <p className="truncate font-mono text-[10px] text-muted-foreground">
            {row.original.entityId}
          </p>
        </div>
      ),
    }),
    helper.accessor("ipAddress", {
      header: "IP",
      enableSorting: false,
      cell: ({ getValue }) => (
        <span className="font-mono text-[10px] text-muted-foreground">
          {getValue() ?? "Not recorded"}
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
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`View audit log ${row.original.id}`}
            className="tap-target max-md:size-11"
            onClick={() => onView(row.original)}
          >
            <EyeIcon aria-hidden="true" />
          </Button>
        </div>
      ),
    }),
  ]
}
