"use client"

import { PageHeader } from "@/components/layout/page-header"
import { formatPeriodLabel } from "@/features/dashboard"

import { AnalyticsBreakdownTable } from "./analytics-breakdown-table"
import { AnalyticsComparisonCard } from "./analytics-comparison-card"
import { AnalyticsDistributionCard } from "./analytics-distribution-card"
import { AnalyticsHeader } from "./analytics-header"
import { AnalyticsKpiGrid } from "./analytics-kpi-grid"
import { AnalyticsSkeleton } from "./analytics-skeleton"
import { AnalyticsStatePanel } from "./analytics-state-panel"
import { AnalyticsTrendCard } from "./analytics-trend-card"
import { useAnalytics } from "../hooks/use-analytics"

export function AnalyticsOverview() {
  const analytics = useAnalytics()

  if (!analytics.isReady) {
    return <AnalyticsSkeleton />
  }

  const snapshot =
    analytics.result?.status === "ready" ? analytics.result.snapshot : null
  const empty = analytics.result?.status === "empty" ? analytics.result : null
  const period = snapshot?.period ?? empty?.period

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description="A closer read of the selected workspace preset. Presets are independent from the Dashboard."
      />

      <AnalyticsHeader
        presetId={analytics.presetId}
        range={analytics.range}
        comparisonLabel={snapshot?.comparisonLabel}
        onPresetChange={analytics.setPreset}
        onRangeChange={analytics.setRange}
      />

      {analytics.isLoading ? (
        <AnalyticsSkeleton />
      ) : analytics.result?.status === "error" ? (
        <AnalyticsStatePanel
          kind="error"
          message={analytics.result.message}
          onRetry={analytics.retry}
        />
      ) : analytics.result?.status === "empty" ? (
        <AnalyticsStatePanel kind="empty" />
      ) : snapshot ? (
        <>
          <p className="text-xs text-muted-foreground">
            {formatPeriodLabel(period!.from, period!.to)}
          </p>
          <AnalyticsKpiGrid metrics={snapshot.metrics} />
          {!snapshot.trend && snapshot.distribution && snapshot.comparison ? (
            <>
              <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
                <AnalyticsDistributionCard
                  distribution={snapshot.distribution}
                />
                <AnalyticsComparisonCard comparison={snapshot.comparison} />
              </div>
              <AnalyticsBreakdownTable comparison={snapshot.comparison} />
            </>
          ) : (
            <>
              <div
                className={
                  snapshot.trend && snapshot.distribution
                    ? "grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]"
                    : "grid gap-4"
                }
              >
                {snapshot.trend ? (
                  <AnalyticsTrendCard trend={snapshot.trend} />
                ) : null}
                {snapshot.distribution ? (
                  <AnalyticsDistributionCard
                    distribution={snapshot.distribution}
                  />
                ) : null}
              </div>
              {snapshot.comparison ? (
                <div className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
                  <AnalyticsComparisonCard comparison={snapshot.comparison} />
                  <AnalyticsBreakdownTable comparison={snapshot.comparison} />
                </div>
              ) : null}
            </>
          )}
        </>
      ) : (
        <AnalyticsStatePanel kind="empty" />
      )}
    </div>
  )
}
