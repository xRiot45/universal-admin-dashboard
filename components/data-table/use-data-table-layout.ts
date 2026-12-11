"use client"

import * as React from "react"
import type {
  ColumnOrderState,
  ColumnSizingState,
  ColumnVisibilityState,
  OnChangeFn,
  RowData,
} from "@tanstack/react-table"

import type { DataTableColumn } from "@/components/data-table/data-table"
import {
  getTableLayoutStorageKey,
  parseTableLayout,
} from "@/components/data-table/table-layout-schema"

const MIN_COLUMN_SIZE = 80
const MAX_COLUMN_SIZE = 480
const PERSIST_DEBOUNCE_MS = 250

export function getColumnId<TData extends RowData>(
  column: DataTableColumn<TData>
): string | null {
  if (column.id) {
    return column.id
  }

  if (
    "accessorKey" in column &&
    typeof column.accessorKey === "string" &&
    column.accessorKey.length > 0
  ) {
    return column.accessorKey
  }

  return null
}

function isFixedColumn<TData extends RowData>(
  column: DataTableColumn<TData>
): boolean {
  return column.enableHiding === false
}

function getColumnIds<TData extends RowData>(
  columns: DataTableColumn<TData>[]
): string[] {
  return columns
    .map((column) => getColumnId(column))
    .filter((id): id is string => Boolean(id))
}

export function createDefaultVisibility<TData extends RowData>(
  columns: DataTableColumn<TData>[],
  defaultVisibility?: ColumnVisibilityState
): ColumnVisibilityState {
  return Object.fromEntries(
    getColumnIds(columns).map((id) => [id, defaultVisibility?.[id] ?? true])
  )
}

export function createDefaultOrder<TData extends RowData>(
  columns: DataTableColumn<TData>[],
  defaultOrder?: ColumnOrderState
): ColumnOrderState {
  const ids = getColumnIds(columns)
  const requested = defaultOrder?.filter((id) => ids.includes(id)) ?? []
  const missing = ids.filter((id) => !requested.includes(id))
  const combined = [...requested, ...missing]
  const fixed = columns
    .filter((column) => isFixedColumn(column))
    .map((column) => getColumnId(column))
    .filter((id): id is string => Boolean(id))

  return [
    ...combined.filter((id) => !fixed.includes(id)),
    ...fixed.filter((id) => combined.includes(id)),
  ]
}

export function sanitizeVisibility<TData extends RowData>(
  columns: DataTableColumn<TData>[],
  value: ColumnVisibilityState
): ColumnVisibilityState {
  const ids = getColumnIds(columns)
  const fixed = new Set(
    columns
      .filter((column) => isFixedColumn(column))
      .map((column) => getColumnId(column))
      .filter((id): id is string => Boolean(id))
  )
  const next = Object.fromEntries(
    ids.map((id) => [id, fixed.has(id) ? true : (value[id] ?? true)])
  )
  const hasVisibleDataColumn = ids.some((id) => !fixed.has(id) && next[id])

  if (!hasVisibleDataColumn) {
    const firstDataColumn = ids.find((id) => !fixed.has(id))

    if (firstDataColumn) {
      next[firstDataColumn] = true
    }
  }

  return next
}

export function sanitizeOrder<TData extends RowData>(
  columns: DataTableColumn<TData>[],
  value: ColumnOrderState
): ColumnOrderState {
  const ids = getColumnIds(columns)
  const requested = value.filter((id) => ids.includes(id))
  const missing = ids.filter((id) => !requested.includes(id))
  const fixed = new Set(
    columns
      .filter((column) => isFixedColumn(column))
      .map((column) => getColumnId(column))
      .filter((id): id is string => Boolean(id))
  )

  return [
    ...[...requested, ...missing].filter((id) => !fixed.has(id)),
    ...ids.filter((id) => fixed.has(id)),
  ]
}

export function sanitizeSizing<TData extends RowData>(
  columns: DataTableColumn<TData>[],
  value: ColumnSizingState
): ColumnSizingState {
  const ids = new Set(getColumnIds(columns))

  return Object.fromEntries(
    Object.entries(value)
      .filter(([id]) => ids.has(id))
      .map(([id, size]) => [
        id,
        Math.min(MAX_COLUMN_SIZE, Math.max(MIN_COLUMN_SIZE, size)),
      ])
  )
}

interface UseDataTableLayoutOptions<TData extends RowData> {
  tableId: string
  columns: DataTableColumn<TData>[]
  defaultVisibility?: ColumnVisibilityState
  defaultOrder?: ColumnOrderState
}

export interface DataTableLayout<TData extends RowData> {
  columnVisibility: ColumnVisibilityState
  columnOrder: ColumnOrderState
  columnSizing: ColumnSizingState
  visibleColumns: DataTableColumn<TData>[]
  isHydrated: boolean
  setColumnVisibility: OnChangeFn<ColumnVisibilityState>
  setColumnOrder: OnChangeFn<ColumnOrderState>
  setColumnSizing: OnChangeFn<ColumnSizingState>
  moveColumn: (columnId: string, direction: "left" | "right") => void
  reset: () => void
}

export function useDataTableLayout<TData extends RowData>({
  tableId,
  columns,
  defaultVisibility,
  defaultOrder,
}: UseDataTableLayoutOptions<TData>): DataTableLayout<TData> {
  const columnsRef = React.useRef(columns)

  React.useEffect(() => {
    columnsRef.current = columns
  }, [columns])
  const storageKey = getTableLayoutStorageKey(tableId)
  const [isHydrated, setIsHydrated] = React.useState(false)
  const [columnVisibility, setVisibilityState] =
    React.useState<ColumnVisibilityState>(() =>
      createDefaultVisibility(columns, defaultVisibility)
    )
  const [columnOrder, setOrderState] = React.useState<ColumnOrderState>(() =>
    createDefaultOrder(columns, defaultOrder)
  )
  const [columnSizing, setSizingState] = React.useState<ColumnSizingState>({})

  React.useEffect(() => {
    let raw: string | null = null

    try {
      raw =
        typeof window === "undefined"
          ? null
          : window.localStorage.getItem(storageKey)
    } catch {
      raw = null
    }

    const stored = parseTableLayout(raw)

    if (stored) {
      setVisibilityState(
        sanitizeVisibility(columnsRef.current, stored.visibility)
      )
      setOrderState(sanitizeOrder(columnsRef.current, stored.order))
      setSizingState(sanitizeSizing(columnsRef.current, stored.sizing))
    } else if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(storageKey)
      } catch {
        // Storage may be blocked; layout stays in memory.
      }
    }

    setIsHydrated(true)
  }, [storageKey])

  React.useEffect(() => {
    if (!isHydrated || typeof window === "undefined") {
      return
    }

    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(
          storageKey,
          JSON.stringify({
            version: 1,
            visibility: columnVisibility,
            order: columnOrder,
            sizing: columnSizing,
          })
        )
      } catch {
        // Layout remains usable in memory when storage is unavailable.
      }
    }, PERSIST_DEBOUNCE_MS)

    return () => window.clearTimeout(timer)
  }, [columnOrder, columnSizing, columnVisibility, isHydrated, storageKey])

  const setColumnVisibility: OnChangeFn<ColumnVisibilityState> =
    React.useCallback((updater) => {
      setVisibilityState((current) => {
        const next = typeof updater === "function" ? updater(current) : updater
        return sanitizeVisibility(columnsRef.current, next)
      })
    }, [])

  const setColumnOrder: OnChangeFn<ColumnOrderState> = React.useCallback(
    (updater) => {
      setOrderState((current) => {
        const next = typeof updater === "function" ? updater(current) : updater
        return sanitizeOrder(columnsRef.current, next)
      })
    },
    []
  )

  const setColumnSizing: OnChangeFn<ColumnSizingState> = React.useCallback(
    (updater) => {
      setSizingState((current) => {
        const next = typeof updater === "function" ? updater(current) : updater
        return sanitizeSizing(columnsRef.current, next)
      })
    },
    []
  )

  const moveColumn = React.useCallback(
    (columnId: string, direction: "left" | "right") => {
      setOrderState((current) => {
        const ids = getColumnIds(columnsRef.current)
        const fixed = new Set(
          columnsRef.current
            .filter((column) => isFixedColumn(column))
            .map((column) => getColumnId(column))
            .filter((id): id is string => Boolean(id))
        )
        const visibleIds = current.filter(
          (id) => ids.includes(id) && !fixed.has(id) && columnVisibility[id]
        )
        const index = visibleIds.indexOf(columnId)
        const targetIndex = direction === "left" ? index - 1 : index + 1

        if (index < 0 || targetIndex < 0 || targetIndex >= visibleIds.length) {
          return current
        }

        const targetId = visibleIds[targetIndex]
        const next = [...current]
        const from = next.indexOf(columnId)
        const to = next.indexOf(targetId!)

        if (from < 0 || to < 0) {
          return current
        }

        next[from] = targetId!
        next[to] = columnId

        return sanitizeOrder(columnsRef.current, next)
      })
    },
    [columnVisibility]
  )

  const reset = React.useCallback(() => {
    setVisibilityState(
      createDefaultVisibility(columnsRef.current, defaultVisibility)
    )
    setOrderState(createDefaultOrder(columnsRef.current, defaultOrder))
    setSizingState({})

    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(storageKey)
      } catch {
        // Ignore storage failures.
      }
    }
  }, [defaultOrder, defaultVisibility, storageKey])

  const visibleColumns = React.useMemo(() => {
    const byId = new Map(
      columns
        .map((column) => [getColumnId(column), column] as const)
        .filter(([id]) => Boolean(id))
    )
    const ordered = columnOrder
      .map((id) => byId.get(id))
      .filter((column): column is DataTableColumn<TData> => Boolean(column))
    const missing = columns.filter((column) => {
      const id = getColumnId(column)
      return id ? !columnOrder.includes(id) : false
    })

    return [...ordered, ...missing].filter((column) => {
      const id = getColumnId(column)
      return id ? columnVisibility[id] !== false : false
    })
  }, [columnOrder, columnVisibility, columns])

  return {
    columnVisibility,
    columnOrder,
    columnSizing,
    visibleColumns,
    isHydrated,
    setColumnVisibility,
    setColumnOrder,
    setColumnSizing,
    moveColumn,
    reset,
  }
}
