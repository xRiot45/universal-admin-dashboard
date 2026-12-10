"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"
import type { z } from "zod"

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { profileSchema } from "@/features/profile/schemas/profile.schema"
import { ProfileAvatar } from "@/features/profile/components/profile-avatar"
import type {
  ProfileData,
  ProfileUpdateResult,
  UpdateProfileInput,
} from "@/features/profile/types/profile.types"
import { isDemoUser } from "@/features/users/utils/demo-users"
import { isAppError } from "@/lib/types/errors"
import { formatDate } from "@/lib/utils/date"

type ProfileFormValues = z.infer<typeof profileSchema>

interface ProfileFormProps {
  profile: ProfileData
  onUpdate: (input: UpdateProfileInput) => Promise<ProfileUpdateResult>
}

export function ProfileForm({ profile, onUpdate }: ProfileFormProps) {
  const defaults = React.useMemo<ProfileFormValues>(
    () => ({
      name: profile.user.name,
      email: profile.user.email,
      avatar: profile.user.avatar ?? "",
    }),
    [profile.user]
  )
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: defaults,
    mode: "onTouched",
  })
  const [isSaving, setIsSaving] = React.useState(false)
  const avatar = useWatch({ control: form.control, name: "avatar" })
  const name = useWatch({ control: form.control, name: "name" })

  React.useEffect(() => {
    form.reset(defaults)
  }, [defaults, form])

  async function handleSubmit(values: ProfileFormValues) {
    setIsSaving(true)

    try {
      await onUpdate({
        name: values.name,
        email: values.email,
        avatar: values.avatar || null,
      })
      toast.success("Profile updated. Your session header is in sync.")
    } catch (cause) {
      form.setError("root", {
        message: isAppError(cause)
          ? cause.message
          : "The profile could not be saved.",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const rootError = form.formState.errors.root?.message
  const isDemo = isDemoUser(profile.user.id)

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <ProfileAvatar name={name || profile.user.name} src={avatar || null} />
        <div className="min-w-0 text-xs text-muted-foreground">
          <p className="font-medium text-foreground">Profile photo</p>
          <p className="mt-0.5 leading-5">
            Add an image URL or keep the initials fallback. File upload is not
            part of this demo.
          </p>
        </div>
      </div>

      <Form {...form}>
        <form
          noValidate
          onSubmit={form.handleSubmit(handleSubmit)}
          className="space-y-5"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full name</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      autoComplete="name"
                      className="h-11 sm:h-[var(--control-height)]"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email address</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="email"
                      autoComplete="email"
                      className="h-11 sm:h-[var(--control-height)]"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="avatar"
              render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>Avatar URL</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      value={field.value ?? ""}
                      type="url"
                      placeholder="https://example.com/avatar.jpg"
                      className="h-11 sm:h-[var(--control-height)]"
                    />
                  </FormControl>
                  <FormDescription>
                    Empty string removes the image and restores initials.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <dl className="grid gap-4 rounded-lg border border-border/70 bg-muted/20 px-3 py-3 sm:grid-cols-3">
            <div>
              <dt className="text-[10px] text-muted-foreground">Role</dt>
              <dd className="mt-0.5 text-sm font-medium">
                {profile.role.name}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] text-muted-foreground">Status</dt>
              <dd className="mt-0.5 text-sm font-medium capitalize">
                {profile.user.status}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] text-muted-foreground">Created</dt>
              <dd className="mt-0.5 text-sm font-medium">
                {formatDate(profile.user.createdAt)}
              </dd>
            </div>
          </dl>

          {isDemo ? (
            <p className="rounded-lg border border-warning/25 bg-warning/5 px-3 py-2 text-xs leading-5 text-warning">
              Demo sign-in uses fixed credentials. Profile edits do not change
              the demo login email.
            </p>
          ) : null}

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
              {isSaving ? "Saving..." : "Save profile"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  )
}
