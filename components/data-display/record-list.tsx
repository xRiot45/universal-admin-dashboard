"use client"

import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type {
  DashboardRecordColumn,
  DashboardRecordRow,
} from "@/features/dashboard/types/dashboard.types"
import { getRecordValue } from "@/features/dashboard/utils/format"

function getStatusVariant(value: string) {
  if (["active", "completed", "on-track", "won"].includes(value)) {
    return "success" as const
  }

  if (["pending", "review", "at-risk"].includes(value)) {
    return "warning" as const
  }

  if (["suspended", "overdue", "lost"].includes(value)) {
    return "destructive" as const
  }

  return "outline" as const
}

function CellValue({
  row,
  column,
}: {
  row: DashboardRecordRow
  column: DashboardRecordColumn
}) {
  const value = getRecordValue(row, column)

  if (column.format === "status") {
    return <Badge variant={getStatusVariant(value)}>{value}</Badge>
  }

  return <span className="truncate">{value}</span>
}

export function RecordList({
  columns,
  rows,
  caption,
}: {
  columns: DashboardRecordColumn[]
  rows: DashboardRecordRow[]
  caption: string
}) {
  return (
    <>
      <div className="hidden sm:block">
        <Table>
          <TableCaption className="sr-only">{caption}</TableCaption>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead key={column.key}>{column.label}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                {columns.map((column) => (
                  <TableCell key={column.key} className="max-w-40">
                    <CellValue row={row} column={column} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="divide-y divide-border/60 sm:hidden">
        {rows.map((row) => (
          <li key={row.id} className="space-y-2 px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <span className="truncate text-xs font-medium">
                {getRecordValue(row, columns[0]!)}
              </span>
              {columns.find((column) => column.format === "status") ? (
                <CellValue
                  row={row}
                  column={columns.find((column) => column.format === "status")!}
                />
              ) : null}
            </div>
            <dl className="grid grid-cols-2 gap-x-3 gap-y-1">
              {columns
                .filter(
                  (column) =>
                    column.key !== columns[0]?.key && column.format !== "status"
                )
                .map((column) => (
                  <div key={column.key} className="contents">
                    <dt className="text-[10px] text-muted-foreground">
                      {column.label}
                    </dt>
                    <dd className="truncate text-right text-[11px]">
                      <CellValue row={row} column={column} />
                    </dd>
                  </div>
                ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  )
}
