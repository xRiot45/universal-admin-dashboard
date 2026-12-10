"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"

import { useServices } from "@/composition/use-services"
import { AppError, toAppError } from "@/lib/types/errors"
import { parsePreviewState } from "@/lib/utils/preview-state"

import type { BillingSnapshot } from "../types/billing.types"

const PREVIEW_ERROR = new AppError({
  code: "UNKNOWN",
  message: "Billing data could not be loaded.",
})

export function useBilling() {
  const services = useServices()
  const searchParams = useSearchParams()
  const previewState = parsePreviewState(searchParams.get("state"))
  const [snapshot, setSnapshot] = React.useState<BillingSnapshot | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<AppError | null>(null)
  const [refreshToken, setRefreshToken] = React.useState(0)

  React.useEffect(() => {
    let active = true

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoading(true)
    setError(null)

    services.billing
      .getSnapshot()
      .then((response) => {
        if (active) {
          setSnapshot(response)
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(toAppError(cause))
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [services, refreshToken])

  const retry = React.useCallback(() => {
    setRefreshToken((token) => token + 1)
  }, [])

  return {
    snapshot: previewState === "empty" ? null : snapshot,
    isLoading: previewState ? false : isLoading,
    error: previewState === "error" ? PREVIEW_ERROR : error,
    isEmptyPreview: previewState === "empty",
    retry,
  }
}
