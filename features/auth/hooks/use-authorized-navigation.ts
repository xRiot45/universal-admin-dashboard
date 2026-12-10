import * as React from "react"

import { useAuth } from "@/features/auth/hooks/use-auth"
import { getAuthorizedNavigation } from "@/features/auth/utils/authorized-navigation"

export function useAuthorizedNavigation() {
  const { user } = useAuth()

  return React.useMemo(() => getAuthorizedNavigation(user), [user])
}
