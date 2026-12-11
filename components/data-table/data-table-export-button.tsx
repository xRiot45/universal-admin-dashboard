"use client"

import * as React from "react"
import type { RowData } from "@tanstack/react-table"
import { DownloadIcon, LoaderCircleIcon } from "lucide-react"
import { toast } from "sonner"

import type { DataTableColumn } from "@/components/data-table/data-table"
import { getColumnId } from "@/components/data-table/use-data-table-layout"
import { Button } from "@/components/ui/button"
import { downloadCsv, toCsv } from "@/lib/utils/csv"
import { isAppError } from "@/lib/types/errors"

export interface ExportColumnDefinition<TData> {
  key: string
  label: string
  getValue: (row: TData) => unknown
}

export function buildExportColumns<TData extends RowData>(
  columns: DataTableColumn<TData>[],
  visibleColumnIds: string[]
): ExportColumnDefinition<TData>[] {
  const byId = new Map(
    columns
      .map((column) => [getColumnId(column), column] as const)
      .filter(([id]) => Boolean(id))
  )

  return visibleColumnIds.flatMap((id) => {
    const column = byId.get(id)
    const exportValue = column?.meta?.exportValue

    if (!column || !exportValue) {
      return []
    }

    const label =
      column.meta?.exportLabel ??
      (typeof column.header === "string" ? column.header : id)

    return [{ key: id, label, getValue: exportValue }]
  })
}

interface DataTableExportButtonProps<TData extends RowData> {
  filename: string
  columns: DataTableColumn<TData>[]
  visibleColumnIds: string[]
  loadRows: () => Promise<TData[]>
  disabled?: boolean
  onExported?: (rowCount: number) => void
}

export function DataTableExportButton<TData extends RowData>({
  filename,
  columns,
  visibleColumnIds,
  loadRows,
  disabled,
  onExported,
}: DataTableExportButtonProps<TData>) {
  const [isExporting, setIsExporting] = React.useState(false)
  const exportColumns = React.useMemo(
    () => buildExportColumns(columns, visibleColumnIds),
    [columns, visibleColumnIds]
  )

  async function exportCsv() {
    if (exportColumns.length === 0) {
      toast.error("No exportable columns are visible.")
      return
    }

    setIsExporting(true)

    try {
      const rows = await loadRows()

      if (rows.length === 0) {
        toast.error("There are no rows to export.")
        return
      }

      const records = rows.map((row) =>
        Object.fromEntries(
          exportColumns.map((column) => [column.key, column.getValue(row)])
        )
      )
      const content = toCsv(
        exportColumns.map((column) => ({
          key: column.key,
          label: column.label,
        })),
        records
      )

      downloadCsv(filename, content)
      toast.success(
        `${rows.length} ${rows.length === 1 ? "row" : "rows"} exported to CSV.`
      )
      onExported?.(rows.length)
    } catch (cause) {
      toast.error(
        isAppError(cause)
          ? cause.message
          : "The CSV export could not be generated."
      )
    } finally {
      setIsExporting(false)
    }
  }

  const noColumns = exportColumns.length === 0

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="h-11 gap-1.5 sm:h-[var(--control-height-sm)]"
      disabled={disabled || isExporting || noColumns}
      title={noColumns ? "No visible columns can be exported." : undefined}
      aria-label={isExporting ? "Exporting CSV" : "Export CSV"}
      onClick={exportCsv}
    >
      {isExporting ? (
        <LoaderCircleIcon aria-hidden="true" className="animate-spin" />
      ) : (
        <DownloadIcon aria-hidden="true" />
      )}
      <span className="hidden sm:inline">
        {isExporting ? "Exporting…" : "Export CSV"}
      </span>
    </Button>
  )
}
