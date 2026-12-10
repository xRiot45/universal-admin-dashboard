import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import type { ProfileData } from "@/features/profile/types/profile.types"
import { formatDateTime } from "@/lib/utils/date"

export function AccountInformation({ profile }: { profile: ProfileData }) {
  return (
    <div className="space-y-4">
      <dl className="grid gap-3 text-xs">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted-foreground">User record</dt>
          <dd className="font-mono text-[10px] text-foreground">
            {profile.user.id}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted-foreground">Role</dt>
          <dd>
            <Link
              href={`/roles/${profile.role.id}`}
              className="font-medium underline-offset-2 hover:underline"
            >
              {profile.role.name}
            </Link>
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted-foreground">Role key</dt>
          <dd>
            <code className="rounded border border-border/70 bg-muted/40 px-1 py-0.5 text-[10px]">
              {profile.role.key}
            </code>
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted-foreground">Status</dt>
          <dd>
            <Badge
              variant="secondary"
              className="h-5 rounded-md px-1.5 text-[10px] font-normal capitalize"
            >
              {profile.user.status}
            </Badge>
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted-foreground">Updated</dt>
          <dd className="font-medium">
            {formatDateTime(profile.user.updatedAt)}
          </dd>
        </div>
      </dl>
      <Link
        href="/settings/security"
        className={buttonVariants({ variant: "outline", size: "sm" })}
      >
        Open security settings
      </Link>
    </div>
  )
}
