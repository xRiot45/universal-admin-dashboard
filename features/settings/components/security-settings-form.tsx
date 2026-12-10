"use client"

import * as React from "react"
import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import { KeyRoundIcon, LockIcon, ShieldCheckIcon } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import type { z } from "zod"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormSwitch,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useAuth, usePermissions } from "@/features/auth"
import { securitySettingsSchema } from "@/features/settings/schemas/settings.schema"
import { useWorkspaceSettings } from "@/features/settings/hooks/use-workspace-settings"
import { formatDateTime } from "@/lib/utils/date"

type SecurityFormValues = z.infer<typeof securitySettingsSchema>

export function SecuritySettingsForm() {
  const { settings, updateSecurity } = useWorkspaceSettings()
  const { can } = usePermissions()
  const { user, session } = useAuth()
  const canUpdate = can("settings.update")
  const defaults = React.useMemo<SecurityFormValues>(
    () => settings.security,
    [settings.security]
  )
  const form = useForm<SecurityFormValues>({
    resolver: zodResolver(securitySettingsSchema),
    defaultValues: defaults,
    mode: "onTouched",
  })
  const [isSaving, setIsSaving] = React.useState(false)

  React.useEffect(() => {
    form.reset(defaults)
  }, [defaults, form])

  async function handleSubmit(values: SecurityFormValues) {
    setIsSaving(true)

    try {
      updateSecurity(values, user?.id)
      toast.success("Security policy saved for this browser.")
    } catch {
      form.setError("root", {
        message: "The security policy could not be saved.",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const rootError = form.formState.errors.root?.message

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold tracking-[-0.01em]">Security</h2>
        <p className="text-sm leading-6 text-muted-foreground">
          Workspace password policy and session posture for this demo.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Policy</CardTitle>
            <CardDescription>
              {canUpdate
                ? "Adjust the demo policy. AuthService does not enforce it."
                : "Your role can view but not change workspace security."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {canUpdate ? (
              <Form {...form}>
                <form
                  noValidate
                  onSubmit={form.handleSubmit(handleSubmit)}
                  className="space-y-5"
                >
                  <FormField
                    control={form.control}
                    name="passwordMinLength"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Minimum password length</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={8}
                            max={72}
                            value={field.value}
                            onChange={(event) =>
                              field.onChange(event.target.valueAsNumber)
                            }
                            onBlur={field.onBlur}
                            name={field.name}
                            ref={field.ref}
                            className="h-11 w-32 sm:h-[var(--control-height)]"
                          />
                        </FormControl>
                        <FormDescription>
                          Between 8 and 72 characters. Demo only.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="requireTwoFactor"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between gap-4 rounded-lg border border-border/70 bg-muted/20 px-3 py-3">
                        <div className="space-y-1">
                          <FormLabel>
                            Require two-factor authentication
                          </FormLabel>
                          <FormDescription>
                            Not enforced in this demo. No QR or secret is
                            generated.
                          </FormDescription>
                        </div>
                        <FormSwitch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          aria-label="Require two-factor authentication"
                        />
                      </FormItem>
                    )}
                  />

                  {rootError ? (
                    <p
                      role="alert"
                      className="rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-2 text-sm text-destructive"
                    >
                      {rootError}
                    </p>
                  ) : null}

                  <div className="flex justify-end border-t border-border/70 pt-5">
                    <Button
                      type="submit"
                      disabled={isSaving || !form.formState.isDirty}
                      className="h-11 sm:h-[var(--control-height)]"
                    >
                      {isSaving ? "Saving..." : "Save security policy"}
                    </Button>
                  </div>
                </form>
              </Form>
            ) : (
              <dl className="grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-muted-foreground">
                    Minimum password length
                  </dt>
                  <dd className="mt-1 text-sm font-medium tabular-nums">
                    {settings.security.passwordMinLength}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">
                    Two-factor authentication
                  </dt>
                  <dd className="mt-1 text-sm font-medium">
                    {settings.security.requireTwoFactor
                      ? "Required (demo)"
                      : "Not required"}
                  </dd>
                </div>
              </dl>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Current session</CardTitle>
              <CardDescription>
                Only the signed-in session is tracked.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium">
                <ShieldCheckIcon
                  aria-hidden="true"
                  className="size-4 text-success"
                />
                This browser
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <LockIcon aria-hidden="true" className="size-3.5" />
                {session
                  ? `Signed in ${formatDateTime(session.issuedAt)}`
                  : "No active session loaded."}
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <KeyRoundIcon aria-hidden="true" className="size-3.5" />
                {session
                  ? `Expires ${formatDateTime(session.expiresAt)}`
                  : "Session expiry unavailable."}
              </div>
              <Link
                href="/settings/profile"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Change password on profile
              </Link>
            </CardContent>
          </Card>

          <div className="rounded-xl border border-info/25 bg-info/5 px-4 py-3 text-xs leading-5 text-info">
            The policy is a demo value. AuthService keeps the fixed demo
            credentials until a real backend replaces it.
          </div>
        </div>
      </div>
    </div>
  )
}
