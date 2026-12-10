"use client"

import { Card, CardContent } from "@/components/ui/card"
import type { ReportSummaryItem } from "@/features/reports/types/report.types"
import { formatReportValue } from "@/features/reports/utils/report-format"

export function ReportSummary({ items }: { items: ReportSummaryItem[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {items.map((item) => (
        <Card key={item.label} size="sm">
          <CardContent className="py-1">
            <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
              {item.label}
            </p>
            <p className="mt-1 text-xl font-semibold tracking-[-0.02em] tabular-nums">
              {formatReportValue(item.value, item.format)}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
