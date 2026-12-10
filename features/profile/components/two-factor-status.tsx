import { ShieldOffIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"

export function TwoFactorStatus() {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-sm font-medium">
          <ShieldOffIcon
            aria-hidden="true"
            className="size-4 text-muted-foreground"
          />
          Authenticator app
        </span>
        <Badge
          variant="outline"
          className="h-5 rounded-md px-1.5 text-[10px] font-normal text-muted-foreground"
        >
          Not configured
        </Badge>
      </div>
      <p className="text-xs leading-5 text-muted-foreground">
        2FA is not enforced in this demo. No QR code or secret is generated.
      </p>
    </div>
  )
}
