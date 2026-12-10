"use client"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatMetricValue } from "@/features/dashboard"

import type { AnalyticsSnapshot } from "../types/analytics.types"

export function AnalyticsBreakdownTable({
  comparison,
}: {
  comparison: NonNullable<AnalyticsSnapshot["comparison"]>
}) {
  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle>Category breakdown</CardTitle>
        <CardDescription>
          Current values compared with the previous period.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-0 pb-0">
        <div className="hidden md:block">
          <Table aria-label="Analytics category breakdown">
            <TableHeader>
              <TableRow>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Current</TableHead>
                <TableHead className="text-right">Previous</TableHead>
                <TableHead className="text-right">Change</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {comparison.rows.map((row) => (
                <TableRow key={row.label}>
                  <TableCell className="font-medium">{row.label}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatMetricValue(row.current, comparison.format)}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground tabular-nums">
                    {formatMetricValue(row.previous, comparison.format)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {row.changePercent === null
                      ? "No prior data"
                      : `${row.changePercent > 0 ? "+" : ""}${row.changePercent.toFixed(1)}%`}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <ul className="divide-y divide-border/60 md:hidden">
          {comparison.rows.map((row) => (
            <li key={row.label} className="px-4 py-3">
              <p className="text-sm font-medium">{row.label}</p>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span>
                  Current:{" "}
                  <span className="font-medium text-foreground">
                    {formatMetricValue(row.current, comparison.format)}
                  </span>
                </span>
                <span>
                  Previous:{" "}
                  <span className="font-medium text-foreground">
                    {formatMetricValue(row.previous, comparison.format)}
                  </span>
                </span>
                <span>
                  Change:{" "}
                  <span className="font-medium text-foreground">
                    {row.changePercent === null
                      ? "No prior data"
                      : `${row.changePercent > 0 ? "+" : ""}${row.changePercent.toFixed(1)}%`}
                  </span>
                </span>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
