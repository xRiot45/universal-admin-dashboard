"use client"

import { SearchIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"
import type {
  ReportStatus,
  ReportType,
} from "@/features/reports/types/report.types"
import { REPORT_TYPE_LABELS } from "@/features/reports/utils/report-format"

const STATUS_OPTIONS: { value: ReportStatus; label: string }[] = [
  { value: "ready", label: "Ready" },
  { value: "archived", label: "Archived" },
]

export function ReportToolbar({
  search,
  type,
  status,
  total,
  onSearchChange,
  onTypeChange,
  onStatusChange,
  onClearFilters,
  columnMenu,
  exportButton,
}: {
  search: string
  type?: ReportType
  status?: ReportStatus
  total: number
  onSearchChange: (value: string) => void
  onTypeChange: (value?: ReportType) => void
  onStatusChange: (value?: ReportStatus) => void
  onClearFilters: () => void
  columnMenu?: React.ReactNode
  exportButton?: React.ReactNode
}) {
  const hasFilters = Boolean(search || type || status)

  return (
    <div className="flex flex-col gap-3 border-b border-border/70 px-3 py-3 sm:px-4">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <SearchIcon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search reports"
            aria-label="Search reports"
            className="h-11 pl-8 sm:h-[var(--control-height)]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={type ?? "all"}
            onValueChange={(value) => {
              if (typeof value === "string") {
                onTypeChange(
                  value === "all" ? undefined : (value as ReportType)
                )
              }
            }}
          >
            <SelectTrigger
              aria-label="Filter by report type"
              className="h-11 sm:h-[var(--control-height)]"
            >
              <span className="text-muted-foreground">Type</span>
              <span className="font-medium">
                {type ? REPORT_TYPE_LABELS[type] : "All"}
              </span>
            </SelectTrigger>
            <SelectContent align="start">
              <SelectItem value="all">All types</SelectItem>
              {(
                Object.entries(REPORT_TYPE_LABELS) as [ReportType, string][]
              ).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={status ?? "all"}
            onValueChange={(value) => {
              if (typeof value === "string") {
                onStatusChange(
                  value === "all" ? undefined : (value as ReportStatus)
                )
              }
            }}
          >
            <SelectTrigger
              aria-label="Filter by report status"
              className="h-11 sm:h-[var(--control-height)]"
            >
              <span className="text-muted-foreground">Status</span>
              <span className="font-medium">
                {status
                  ? STATUS_OPTIONS.find((item) => item.value === status)?.label
                  : "All"}
              </span>
            </SelectTrigger>
            <SelectContent align="start">
              <SelectItem value="all">All statuses</SelectItem>
              {STATUS_OPTIONS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {columnMenu}
          {exportButton}
          {hasFilters ? (
            <Button
              variant="ghost"
              className="h-11 px-2 text-muted-foreground sm:h-[var(--control-height)]"
              onClick={onClearFilters}
            >
              <XIcon aria-hidden="true" />
              Clear filters
            </Button>
          ) : null}
        </div>
      </div>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {total} {total === 1 ? "report" : "reports"}
        {hasFilters ? " matching the current filters" : " available"}
      </p>
    </div>
  )
}
