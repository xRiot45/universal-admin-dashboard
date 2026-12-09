"use client"

import * as React from "react"

import { createAppContainer } from "@/composition/container"
import { clientEnv } from "@/lib/config/env.client"
import type { DataSource, MockPersistenceMode } from "@/lib/types/data"
import type { AppContainer } from "@/composition/container"

interface CompositionContextValue {
  container: AppContainer
  isHydrated: boolean
}

const CompositionContext = React.createContext<CompositionContextValue | null>(
  null
)

export function CompositionProvider({
  dataSource,
  persistenceMode,
  children,
}: {
  dataSource: DataSource
  persistenceMode?: MockPersistenceMode
  children: React.ReactNode
}) {
  const [container] = React.useState(() =>
    createAppContainer({
      dataSource,
      persistenceMode:
        persistenceMode ?? clientEnv.NEXT_PUBLIC_MOCK_PERSISTENCE,
    })
  )
  const [isHydrated, setIsHydrated] = React.useState(false)

  React.useEffect(() => {
    container.database.loadFromPersistence()
    // The mock database may swap from fixtures to stored data after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsHydrated(true)
  }, [container])

  const value = React.useMemo(
    () => ({ container, isHydrated }),
    [container, isHydrated]
  )

  return (
    <CompositionContext.Provider value={value}>
      {children}
    </CompositionContext.Provider>
  )
}

export function useComposition(): CompositionContextValue {
  const context = React.useContext(CompositionContext)

  if (!context) {
    throw new Error("useComposition must be used inside CompositionProvider.")
  }

  return context
}

export function useServices() {
  return useComposition().container.services
}
