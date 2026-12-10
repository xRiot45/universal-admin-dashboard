"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { InfoIcon } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import type { z } from "zod"

import { Button } from "@/components/ui/button"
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
  FormSelectTrigger,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useAuth, usePermissions } from "@/features/auth"
import { generalSettingsFormSchema } from "@/features/settings/schemas/settings.schema"
import { useWorkspaceSettings } from "@/features/settings/hooks/use-workspace-settings"
import { isAppError } from "@/lib/types/errors"

type GeneralFormValues = z.infer<typeof generalSettingsFormSchema>

const LOCALES = [
  { value: "en-US", label: "English (US)" },
  { value: "id-ID", label: "Bahasa Indonesia" },
] as const

const TIMEZONES = [
  { value: "UTC", label: "UTC" },
  { value: "Asia/Jakarta", label: "Asia/Jakarta (WIB)" },
] as const

const DATE_FORMATS = [
  { value: "MMM d, yyyy", label: "Jan 5, 2026" },
  { value: "dd MMM yyyy", label: "05 Jan 2026" },
  { value: "yyyy-MM-dd", label: "2026-01-05" },
] as const

export function GeneralSettingsForm() {
  const { settings, updateGeneral } = useWorkspaceSettings()
  const { can } = usePermissions()
  const { user } = useAuth()
  const canUpdate = can("settings.update")
  const defaults = React.useMemo<GeneralFormValues>(
    () => ({ ...settings.general, logoUrl: settings.general.logoUrl ?? "" }),
    [settings.general]
  )
  const form = useForm<GeneralFormValues>({
    resolver: zodResolver(generalSettingsFormSchema),
    defaultValues: defaults,
    mode: "onTouched",
  })
  const [isSaving, setIsSaving] = React.useState(false)

  React.useEffect(() => {
    form.reset(defaults)
  }, [defaults, form])

  async function handleSubmit(values: GeneralFormValues) {
    setIsSaving(true)

    try {
      updateGeneral(
        { ...values, logoUrl: values.logoUrl || undefined },
        user?.id
      )
      toast.success("General settings saved for this browser.")
    } catch (cause) {
      form.setError("root", {
        message: isAppError(cause)
          ? cause.message
          : "The settings could not be saved.",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const rootError = form.formState.errors.root?.message

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold tracking-[-0.01em]">General</h2>
        <p className="text-sm leading-6 text-muted-foreground">
          Workspace identity and formatting defaults. These values stay in this
          browser.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Workspace identity</CardTitle>
            <CardDescription>
              {canUpdate
                ? "Update the preview values below."
                : "Your role can view but not change workspace settings."}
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
                    name="appName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Application name</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            className="h-11 sm:h-[var(--control-height)]"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="appDescription"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Application description</FormLabel>
                        <FormControl>
                          <Textarea {...field} rows={3} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="logoUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Logo URL</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="url"
                            placeholder="https://example.com/logo.png"
                            className="h-11 sm:h-[var(--control-height)]"
                          />
                        </FormControl>
                        <FormDescription>
                          Optional. Leave empty to use the workspace initial.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid gap-4 sm:grid-cols-3">
                    <FormField
                      control={form.control}
                      name="locale"
                      render={({ field }) => (
                        <FormItem className="min-w-0">
                          <FormLabel>Locale</FormLabel>
                          <Select
                            value={field.value}
                            onValueChange={field.onChange}
                          >
                            <FormSelectTrigger>
                              {
                                LOCALES.find(
                                  (locale) => locale.value === field.value
                                )?.label
                              }
                            </FormSelectTrigger>
                            <SelectContent align="start">
                              {LOCALES.map((locale) => (
                                <SelectItem
                                  key={locale.value}
                                  value={locale.value}
                                >
                                  {locale.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="timezone"
                      render={({ field }) => (
                        <FormItem className="min-w-0">
                          <FormLabel>Timezone</FormLabel>
                          <Select
                            value={field.value}
                            onValueChange={field.onChange}
                          >
                            <FormSelectTrigger>
                              {
                                TIMEZONES.find(
                                  (timezone) => timezone.value === field.value
                                )?.label
                              }
                            </FormSelectTrigger>
                            <SelectContent align="start">
                              {TIMEZONES.map((timezone) => (
                                <SelectItem
                                  key={timezone.value}
                                  value={timezone.value}
                                >
                                  {timezone.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="dateFormat"
                      render={({ field }) => (
                        <FormItem className="min-w-0">
                          <FormLabel>Date format</FormLabel>
                          <Select
                            value={field.value}
                            onValueChange={field.onChange}
                          >
                            <FormSelectTrigger>
                              {
                                DATE_FORMATS.find(
                                  (format) => format.value === field.value
                                )?.label
                              }
                            </FormSelectTrigger>
                            <SelectContent align="start">
                              {DATE_FORMATS.map((format) => (
                                <SelectItem
                                  key={format.value}
                                  value={format.value}
                                >
                                  {format.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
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
                      {isSaving ? "Saving..." : "Save general settings"}
                    </Button>
                  </div>
                </form>
              </Form>
            ) : (
              <ReadOnlyGeneral settings={settings.general} />
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Preview</CardTitle>
              <CardDescription>
                How the workspace identity reads in product surfaces.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-start gap-3 rounded-lg border border-border/70 bg-muted/25 p-3">
                {settings.general.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={settings.general.logoUrl}
                    alt=""
                    width={40}
                    height={40}
                    className="size-10 rounded-md border border-border/60 object-cover"
                  />
                ) : (
                  <span className="grid size-10 shrink-0 place-items-center rounded-md bg-primary text-sm font-semibold text-primary-foreground">
                    {settings.general.appName.slice(0, 1).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {settings.general.appName}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-muted-foreground">
                    {settings.general.appDescription || "No description"}
                  </p>
                  <p className="mt-1.5 text-[10px] text-muted-foreground">
                    {settings.general.locale} · {settings.general.timezone} ·{" "}
                    {settings.general.dateFormat}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-2.5 rounded-xl border border-info/25 bg-info/5 px-4 py-3 text-xs leading-5 text-info">
            <InfoIcon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
            <p>
              Preview only. AppConfig remains the deployment source, so the app
              shell and page title do not change here.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function ReadOnlyGeneral({ settings }: { settings: GeneralFormValues }) {
  return (
    <dl className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <dt className="text-xs text-muted-foreground">Application name</dt>
        <dd className="mt-1 text-sm font-medium">{settings.appName}</dd>
      </div>
      <div className="sm:col-span-2">
        <dt className="text-xs text-muted-foreground">Description</dt>
        <dd className="mt-1 text-sm">
          {settings.appDescription || "No description"}
        </dd>
      </div>
      <div>
        <dt className="text-xs text-muted-foreground">Locale</dt>
        <dd className="mt-1 text-sm">{settings.locale}</dd>
      </div>
      <div>
        <dt className="text-xs text-muted-foreground">Timezone</dt>
        <dd className="mt-1 text-sm">{settings.timezone}</dd>
      </div>
      <div>
        <dt className="text-xs text-muted-foreground">Date format</dt>
        <dd className="mt-1 text-sm">{settings.dateFormat}</dd>
      </div>
      <div>
        <dt className="text-xs text-muted-foreground">Logo URL</dt>
        <dd className="mt-1 truncate text-sm">
          {settings.logoUrl || "Workspace initial"}
        </dd>
      </div>
    </dl>
  )
}
