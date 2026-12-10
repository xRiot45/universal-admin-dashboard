"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { CheckCircle2Icon, KeyRoundIcon } from "lucide-react"
import { useForm } from "react-hook-form"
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
import { changePasswordSchema } from "@/features/profile/schemas/profile.schema"

type ChangePasswordValues = z.infer<typeof changePasswordSchema>

const EMPTY: ChangePasswordValues = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
}

export function ChangePasswordForm({ username }: { username?: string }) {
  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: EMPTY,
    mode: "onTouched",
  })
  const [success, setSuccess] = React.useState(false)

  function handleSubmit() {
    // Simulation only: no credential is read, hashed, or stored.
    setSuccess(true)
    form.reset(EMPTY)
  }

  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit(handleSubmit)}
        className="space-y-4"
      >
        {username ? (
          <input
            type="email"
            name="username"
            autoComplete="username"
            value={username}
            readOnly
            hidden
          />
        ) : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="currentPassword"
            render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Current password</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="password"
                    autoComplete="current-password"
                    className="h-11 sm:h-[var(--control-height)]"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="newPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>New password</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="password"
                    autoComplete="new-password"
                    className="h-11 sm:h-[var(--control-height)]"
                  />
                </FormControl>
                <FormDescription>At least 8 characters.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirm new password</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="password"
                    autoComplete="new-password"
                    className="h-11 sm:h-[var(--control-height)]"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {success ? (
          <p
            role="status"
            className="flex items-start gap-2 rounded-lg border border-success/25 bg-success/5 px-3 py-2 text-xs leading-5 text-success"
          >
            <CheckCircle2Icon
              aria-hidden="true"
              className="mt-0.5 size-3.5 shrink-0"
            />
            Demo password unchanged. Sign-in still uses demo1234.
          </p>
        ) : null}

        <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-4">
          <p className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <KeyRoundIcon aria-hidden="true" className="size-3" />
            Simulation only. No credential is stored.
          </p>
          <Button
            type="submit"
            variant="outline"
            className="h-11 sm:h-[var(--control-height)]"
          >
            Update password
          </Button>
        </div>
      </form>
    </Form>
  )
}
