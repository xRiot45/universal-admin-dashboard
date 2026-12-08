"use client"

import * as React from "react"

import { ErrorState } from "@/components/feedback/error-state"

export default function DashboardError({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  React.useEffect(() => {
    console.error(error)
  }, [error])

  return <ErrorState onRetry={retry} />
}
