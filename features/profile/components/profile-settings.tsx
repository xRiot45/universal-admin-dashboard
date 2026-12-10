"use client"

import { ErrorState } from "@/components/feedback/error-state"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/features/auth"
import { AccountInformation } from "@/features/profile/components/account-information"
import { ActiveSessions } from "@/features/profile/components/active-sessions"
import { ChangePasswordForm } from "@/features/profile/components/change-password-form"
import { ConnectedAccounts } from "@/features/profile/components/connected-accounts"
import { ProfileForm } from "@/features/profile/components/profile-form"
import { TwoFactorStatus } from "@/features/profile/components/two-factor-status"
import { useProfile } from "@/features/profile/hooks/use-profile"

export function ProfileSettings() {
  const { profile, isLoading, error, updateProfile } = useProfile()
  const { session } = useAuth()

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-72 w-full rounded-xl" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    )
  }

  if (error || !profile) {
    return (
      <ErrorState
        title="Profile could not load"
        description={
          error?.message ??
          "The account record for this session is not available."
        }
        headingLevel="h2"
      />
    )
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold tracking-[-0.01em]">Profile</h2>
        <p className="text-sm leading-6 text-muted-foreground">
          Your identity, session, and account details. Profile changes sync to
          the header immediately.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Personal information</CardTitle>
              <CardDescription>
                Name, email, and avatar for this account.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ProfileForm profile={profile} onUpdate={updateProfile} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Change password</CardTitle>
              <CardDescription>
                Simulated flow. The demo credential never changes.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChangePasswordForm username={profile.user.email} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Account</CardTitle>
              <CardDescription>Read-only record details.</CardDescription>
            </CardHeader>
            <CardContent>
              <AccountInformation profile={profile} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Active sessions</CardTitle>
              <CardDescription>Only the current browser.</CardDescription>
            </CardHeader>
            <CardContent>
              <ActiveSessions session={session} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Two-factor authentication</CardTitle>
              <CardDescription>Status only in this demo.</CardDescription>
            </CardHeader>
            <CardContent>
              <TwoFactorStatus />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Connected accounts</CardTitle>
              <CardDescription>No provider is connected.</CardDescription>
            </CardHeader>
            <CardContent>
              <ConnectedAccounts />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
