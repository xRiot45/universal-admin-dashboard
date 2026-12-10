"use client"

import * as React from "react"
import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"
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
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { PermissionMatrix } from "@/features/roles/components/permission-matrix"
import { roleFormSchema } from "@/features/roles/schemas/role.schema"
import { generateCustomRoleKey } from "@/features/roles/utils/role-key"
import { isAppError } from "@/lib/types/errors"

type RoleFormValues = z.infer<typeof roleFormSchema>

interface RoleFormProps {
  variant: "create" | "edit"
  defaultValues: RoleFormValues
  roleKey?: string
  submitLabel: string
  cancelHref: string
  readOnly?: boolean
  onSubmit: (values: RoleFormValues) => Promise<void>
}

export function RoleForm({
  variant,
  defaultValues,
  roleKey,
  submitLabel,
  cancelHref,
  readOnly = false,
  onSubmit,
}: RoleFormProps) {
  const form = useForm<RoleFormValues>({
    resolver: zodResolver(roleFormSchema),
    defaultValues,
    mode: "onTouched",
  })
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const name = useWatch({ control: form.control, name: "name" })
  const previewKey =
    variant === "create" ? generateCustomRoleKey(name ?? "") : roleKey

  React.useEffect(() => {
    form.reset(defaultValues)
  }, [defaultValues, form])

  async function handleSubmit(values: RoleFormValues) {
    setIsSubmitting(true)

    try {
      await onSubmit(values)
    } catch (cause) {
      form.setError("root", {
        message: isAppError(cause)
          ? cause.message
          : "The role could not be saved. Try again.",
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
        <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Role name</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    placeholder="Support Agent"
                    disabled={readOnly}
                    className="h-11 sm:h-[var(--control-height)]"
                  />
                </FormControl>
                <FormDescription>
                  A descriptive name shown in the role table and user form.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid gap-2">
            <span className="text-sm leading-none font-medium">Role key</span>
            <code className="flex h-11 items-center truncate rounded-md border border-border/70 bg-muted/40 px-2.5 text-xs text-muted-foreground sm:h-[var(--control-height)]">
              {previewKey || "custom_role_key"}
            </code>
            <p className="text-xs leading-5 text-muted-foreground">
              Generated from the name and fixed after creation.
            </p>
          </div>

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    rows={2}
                    placeholder="What this role is responsible for."
                    disabled={readOnly}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="permissions"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Permissions</FormLabel>
              <FormControl>
                <div>
                  <PermissionMatrix
                    value={field.value}
                    onChange={field.onChange}
                    disabled={readOnly}
                    idPrefix={variant}
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {rootError ? (
          <p
            role="alert"
            className="rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-2 text-sm leading-6 text-destructive"
          >
            {rootError}
          </p>
        ) : null}

        {readOnly ? null : (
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
                isSubmitting || (variant === "edit" && !form.formState.isDirty)
              }
              className="h-11 sm:h-[var(--control-height)]"
            >
              {isSubmitting ? "Saving..." : submitLabel}
            </Button>
          </div>
        )}
      </form>
    </Form>
  )
}
