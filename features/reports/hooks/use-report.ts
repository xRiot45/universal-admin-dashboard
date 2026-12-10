"use client"

import * as React from "react"

import { useServices } from "@/composition/use-services"
import { toAppError } from "@/lib/types/errors"
import type { AppError } from "@/lib/types/errors"

import type { Report } from "../types/report.types"

export function useReport(id: string) {
  const services = useServices()
  const [report, setReport] = React.useState<Report | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<AppError | null>(null)

  React.useEffect(() => {
    let active = true

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoading(true)
    setError(null)

    services.reports
      .getById(id)
      .then((response) => {
        if (active) {
          setReport(response)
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
  }, [services, id])

  return { report, isLoading, error }
}
