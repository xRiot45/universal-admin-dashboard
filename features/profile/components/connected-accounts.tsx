import { Link2Icon } from "lucide-react"

import { EmptyState } from "@/components/feedback/empty-state"

export function ConnectedAccounts() {
  return (
    <EmptyState
      icon={Link2Icon}
      title="No connected accounts"
      description="Connected accounts arrive with a real backend. No OAuth provider is simulated here."
      className="border-0 bg-transparent px-2 py-6"
    />
  )
}
