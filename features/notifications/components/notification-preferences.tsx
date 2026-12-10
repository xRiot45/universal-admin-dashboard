"use client"

import * as React from "react"
import { BellIcon, InfoIcon, MailIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { usePermissions } from "@/features/auth"
import { NOTIFICATION_CATEGORY_META } from "@/features/notifications/config/notification-meta"
import { useNotificationPreferences } from "@/features/notifications/hooks/use-notification-preferences"
import type { NotificationCategory } from "@/features/notifications"

const CATEGORY_ROWS: NotificationCategory[] = [
  "system",
  "account",
  "billing",
  "security",
  "support",
]

export function NotificationPreferences() {
  const { preferences, save, error } = useNotificationPreferences()
  const { can } = usePermissions()
  const canUpdate = can("notifications.update")
  const [draft, setDraft] = React.useState(preferences)

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraft(preferences)
  }, [preferences])

  if (!preferences || !draft) {
    return null
  }

  const isDirty = JSON.stringify(draft) !== JSON.stringify(preferences)

  function handleSave() {
    try {
      save(draft!)
      toast.success("Notification preferences saved for this browser.")
    } catch (cause) {
      toast.error(error(cause))
    }
  }

  return (
    <Card id="notification-preferences">
      <CardHeader>
        <CardTitle>Personal preferences</CardTitle>
        <CardDescription>
          {canUpdate
            ? "Choose what reaches your inbox. These values apply to this browser only."
            : "Your role can view but not change notification preferences."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-center justify-between gap-4 rounded-lg border border-border/70 bg-muted/20 px-3 py-3">
            <span className="flex items-start gap-2">
              <MailIcon
                aria-hidden="true"
                className="mt-0.5 size-4 text-muted-foreground"
              />
              <span>
                <span className="block text-sm font-medium">
                  Email notifications
                </span>
                <span className="mt-0.5 block text-[10px] leading-4 text-muted-foreground">
                  Receive activity summaries by email.
                </span>
              </span>
            </span>
            <Switch
              checked={draft.emailEnabled}
              disabled={!canUpdate}
              aria-label="Email notifications"
              onCheckedChange={(checked) =>
                setDraft((current) =>
                  current
                    ? { ...current, emailEnabled: Boolean(checked) }
                    : current
                )
              }
            />
          </div>

          <div className="flex items-center justify-between gap-4 rounded-lg border border-border/70 bg-muted/20 px-3 py-3">
            <span className="flex items-start gap-2">
              <BellIcon
                aria-hidden="true"
                className="mt-0.5 size-4 text-muted-foreground"
              />
              <span>
                <span className="block text-sm font-medium">
                  In-app notifications
                </span>
                <span className="mt-0.5 block text-[10px] leading-4 text-muted-foreground">
                  Show activity in the menu and inbox.
                </span>
              </span>
            </span>
            <Switch
              checked={draft.inAppEnabled}
              disabled={!canUpdate}
              aria-label="In-app notifications"
              onCheckedChange={(checked) =>
                setDraft((current) =>
                  current
                    ? { ...current, inAppEnabled: Boolean(checked) }
                    : current
                )
              }
            />
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">Categories</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {CATEGORY_ROWS.map((category) => (
              <div
                key={category}
                className="flex items-center justify-between gap-4 rounded-lg px-1 py-1.5"
              >
                <span>
                  <span className="block text-sm">
                    {NOTIFICATION_CATEGORY_META[category].label}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    Include this category in your inbox.
                  </span>
                </span>
                <Switch
                  checked={draft.categories[category]}
                  disabled={!canUpdate}
                  aria-label={`${NOTIFICATION_CATEGORY_META[category].label} notifications`}
                  onCheckedChange={(checked) =>
                    setDraft((current) =>
                      current
                        ? {
                            ...current,
                            categories: {
                              ...current.categories,
                              [category]: Boolean(checked),
                            },
                          }
                        : current
                    )
                  }
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-border/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-1.5 text-[10px] leading-4 text-muted-foreground">
            <InfoIcon aria-hidden="true" className="mt-0.5 size-3 shrink-0" />
            Preferences are saved for this demo. A real backend would apply
            them.
          </p>
          {canUpdate ? (
            <Button
              variant="outline"
              disabled={!isDirty}
              onClick={handleSave}
              className="h-11 sm:h-[var(--control-height)]"
            >
              Save preferences
            </Button>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}
