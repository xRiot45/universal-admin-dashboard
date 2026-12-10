"use client"

import * as React from "react"
import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import type { z } from "zod"

import { Button, buttonVariants } from "@/components/ui/button"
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
import type { Role } from "@/features/roles"
import { userFormSchema } from "@/features/users/schemas/user.schema"
import { USER_STATUS_OPTIONS } from "@/features/users/components/user-status-badge"
import type { UserStatus } from "@/features/users"
import { isAppError } from "@/lib/types/errors"

type UserFormValues = z.infer<typeof userFormSchema>

interface UserFormProps {
  variant: "create" | "edit"
  defaultValues: UserFormValues
  roles: Role[]
  submitLabel: string
  cancelHref: string
  readOnly?: boolean
  onSubmit: (values: UserFormValues) => Promise<void>
}

export function UserForm({
  variant,
  defaultValues,
  roles,
  submitLabel,
  cancelHref,
  readOnly = false,
  onSubmit,
}: UserFormProps) {
  const form = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues,
    mode: "onTouched",
  })
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  React.useEffect(() => {
    form.reset(defaultValues)
  }, [defaultValues, form])

  async function handleSubmit(values: UserFormValues) {
    setIsSubmitting(true)

    try {
      await onSubmit(values)
    } catch (cause) {
      if (isAppError(cause)) {
        if (
          cause.code === "CONFLICT" &&
          String(cause.message).toLowerCase().includes("email")
        ) {
          form.setError("email", { message: cause.message })
          return
        }

        form.setError("root", { message: cause.message })
        return
      }

      form.setError("root", {
        message: "The user could not be saved. Try again.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const rootError = form.formState.errors.root?.message

  return (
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
              <FormItem className="sm:col-span-2">
                <FormLabel>Full name</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    autoComplete="name"
                    placeholder="Maya Turner"
                    disabled={readOnly}
                    className="h-11 sm:h-[var(--control-height)]"
                  />
                </FormControl>
                <FormDescription>
                  Shown in the directory, audit log, and notification receipts.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Email address</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="email"
                    autoComplete="email"
                    placeholder="maya@example.com"
                    disabled={readOnly}
                    className="h-11 sm:h-[var(--control-height)]"
                  />
                </FormControl>
                <FormDescription>
                  Demo sign-in uses fixed credentials. This email identifies the
                  directory record only.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="roleId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Role</FormLabel>
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={readOnly}
                >
                  <FormSelectTrigger>
                    {roles.find((role) => role.id === field.value)?.name ??
                      "Select a role"}
                  </FormSelectTrigger>
                  <SelectContent align="start">
                    {roles.map((role) => (
                      <SelectItem key={role.id} value={role.id}>
                        {role.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>
                  Role permissions apply after the user signs in again.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select
                  value={field.value}
                  onValueChange={(value) => {
                    if (typeof value === "string") {
                      field.onChange(value as UserStatus)
                    }
                  }}
                  disabled={readOnly}
                >
                  <FormSelectTrigger>
                    {
                      USER_STATUS_OPTIONS.find(
                        (option) => option.value === field.value
                      )?.label
                    }
                  </FormSelectTrigger>
                  <SelectContent align="start">
                    {USER_STATUS_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>
                  {variant === "create"
                    ? "Invited accounts can be activated later."
                    : "Status changes are recorded in the audit log."}
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {rootError ? (
          <p
            role="alert"
            className="rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-2 text-sm leading-6 text-destructive"
          >
            {rootError}
          </p>
        ) : null}

        <div className="flex flex-col-reverse gap-2 border-t border-border/70 pt-5 sm:flex-row sm:justify-end">
          <Link
            href={cancelHref}
            className={buttonVariants({
              variant: "outline",
              className: "h-11 sm:h-[var(--control-height)]",
            })}
          >
            Cancel
          </Link>
          <Button
            type="submit"
            disabled={
              readOnly ||
              isSubmitting ||
              (variant === "edit" && !form.formState.isDirty)
            }
            className="h-11 sm:h-[var(--control-height)]"
          >
            {isSubmitting ? "Saving..." : submitLabel}
          </Button>
        </div>
      </form>
    </Form>
  )
}
