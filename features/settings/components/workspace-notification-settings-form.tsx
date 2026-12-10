"use client"

import * as React from "react"
import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import { BellIcon, MailIcon } from "lucide-react"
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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormSwitch,
} from "@/components/ui/form"
import { useAuth, usePermissions } from "@/features/auth"
import type { NotificationCategory } from "@/features/notifications"
import { notificationSettingsSchema } from "@/features/settings/schemas/settings.schema"
import { useWorkspaceSettings } from "@/features/settings/hooks/use-workspace-settings"

type NotificationFormValues = z.infer<typeof notificationSettingsSchema>

const CATEGORY_ROWS: {
  id: NotificationCategory
  label: string
  description: string
}[] = [
  {
    id: "system",
    label: "System",
    description: "Workspace updates and maintenance notices.",
  },
  {
    id: "account",
    label: "Account",
    description: "User lifecycle and profile changes.",
  },
  {
    id: "billing",
    label: "Billing",
    description: "Invoices, plans, and payment events.",
  },
  {
    id: "security",
    label: "Security",
    description: "Password, session, and access alerts.",
  },
  {
    id: "support",
    label: "Support",
    description: "Ticket replies and help requests.",
  },
]

export function WorkspaceNotificationSettingsForm() {
  const { settings, updateNotifications } = useWorkspaceSettings()
  const { can } = usePermissions()
  const { user } = useAuth()
  const canUpdate = can("settings.update")
  const canPersonalize = can("notifications.update")
  const defaults = React.useMemo<NotificationFormValues>(
    () => settings.notifications,
    [settings.notifications]
  )
  const form = useForm<NotificationFormValues>({
    resolver: zodResolver(notificationSettingsSchema),
    defaultValues: defaults,
    mode: "onTouched",
  })
  const [isSaving, setIsSaving] = React.useState(false)

  React.useEffect(() => {
    form.reset(defaults)
  }, [defaults, form])

  async function handleSubmit(values: NotificationFormValues) {
    setIsSaving(true)

    try {
      updateNotifications(values, user?.id)
      toast.success("Workspace notification defaults saved.")
    } catch {
      form.setError("root", {
        message: "The notification defaults could not be saved.",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const rootError = form.formState.errors.root?.message

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold tracking-[-0.01em]">
          Notifications
        </h2>
        <p className="text-sm leading-6 text-muted-foreground">
          Workspace delivery defaults. Personal preferences live in the
          notification center.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Delivery defaults</CardTitle>
            <CardDescription>
              {canUpdate
                ? "Set the demo defaults for new activity."
                : "Your role can view but not change workspace notifications."}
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
                    name="emailEnabled"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between gap-4 rounded-lg border border-border/70 bg-muted/20 px-3 py-3">
                        <div className="space-y-1">
                          <FormLabel>Email notifications</FormLabel>
                          <FormDescription>
                            Default delivery channel for workspace activity.
                          </FormDescription>
                        </div>
                        <FormSwitch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          aria-label="Enable email notifications"
                        />
                        <MailIcon
                          aria-hidden="true"
                          className="size-4 text-muted-foreground"
                        />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="inAppEnabled"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between gap-4 rounded-lg border border-border/70 bg-muted/20 px-3 py-3">
                        <div className="space-y-1">
                          <FormLabel>In-app notifications</FormLabel>
                          <FormDescription>
                            Show activity in the notification center and menu.
                          </FormDescription>
                        </div>
                        <FormSwitch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          aria-label="Enable in-app notifications"
                        />
                        <BellIcon
                          aria-hidden="true"
                          className="size-4 text-muted-foreground"
                        />
                      </FormItem>
                    )}
                  />

                  <div className="space-y-2 border-t border-border/70 pt-4">
                    <p className="text-sm font-medium">Categories</p>
                    <div className="grid gap-2">
                      {CATEGORY_ROWS.map((category) => (
                        <FormField
                          key={category.id}
                          control={form.control}
                          name={`categories.${category.id}`}
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between gap-4 rounded-lg px-1 py-1.5">
                              <div className="space-y-0.5">
                                <FormLabel>{category.label}</FormLabel>
                                <FormDescription>
                                  {category.description}
                                </FormDescription>
                              </div>
                              <FormSwitch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                aria-label={`Enable ${category.label} notifications`}
                              />
                            </FormItem>
                          )}
                        />
                      ))}
                    </div>
                  </div>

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
                      {isSaving ? "Saving..." : "Save notification defaults"}
                    </Button>
                  </div>
                </form>
              </Form>
            ) : (
              <ReadOnlyNotifications settings={settings.notifications} />
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Personal preferences</CardTitle>
              <CardDescription>
                Your own delivery choices are separate from workspace defaults.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs leading-5 text-muted-foreground">
                Change what you receive from the notification center. These
                preferences are saved per user in this browser.
              </p>
              {canPersonalize ? (
                <Link
                  href="/notifications"
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  Open personal preferences
                </Link>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Your role cannot change notification preferences.
                </p>
              )}
            </CardContent>
          </Card>

          <div className="rounded-xl border border-info/25 bg-info/5 px-4 py-3 text-xs leading-5 text-info">
            Defaults are demo values. They do not filter the fixture
            notifications already in the workspace.
          </div>
        </div>
      </div>
    </div>
  )
}

function ReadOnlyNotifications({
  settings,
}: {
  settings: NotificationFormValues
}) {
  return (
    <dl className="grid gap-4">
      <div className="flex items-center justify-between gap-4">
        <dt className="text-sm">Email notifications</dt>
        <dd className="text-sm font-medium">
          {settings.emailEnabled ? "On" : "Off"}
        </dd>
      </div>
      <div className="flex items-center justify-between gap-4">
        <dt className="text-sm">In-app notifications</dt>
        <dd className="text-sm font-medium">
          {settings.inAppEnabled ? "On" : "Off"}
        </dd>
      </div>
      <div className="border-t border-border/70 pt-3">
        <dt className="text-xs text-muted-foreground">Categories</dt>
        <dd className="mt-2 grid gap-2">
          {CATEGORY_ROWS.map((category) => (
            <div
              key={category.id}
              className="flex items-center justify-between gap-4 text-sm"
            >
              <span>{category.label}</span>
              <span className="font-medium">
                {settings.categories[category.id] ? "On" : "Off"}
              </span>
            </div>
          ))}
        </dd>
      </div>
    </dl>
  )
}
