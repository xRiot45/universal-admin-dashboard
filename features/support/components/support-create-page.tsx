"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowLeftIcon } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import type { z } from "zod"

import { PageHeader } from "@/components/layout/page-header"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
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
import { useServices } from "@/composition/use-services"
import { useAuth } from "@/features/auth"
import {
  TICKET_CATEGORY_OPTIONS,
  TICKET_PRIORITY_META,
  TICKET_PRIORITY_OPTIONS,
} from "@/features/support/config/support-meta"
import { createTicketSchema } from "@/features/support/schemas/support.schema"
import type { TicketPriority } from "@/features/support/types/support.types"
import { isAppError } from "@/lib/types/errors"

type CreateTicketValues = z.infer<typeof createTicketSchema>

const DEFAULTS: CreateTicketValues = {
  subject: "",
  category: "technical",
  priority: "normal",
  message: "",
}

export function SupportCreatePage() {
  const services = useServices()
  const { user } = useAuth()
  const router = useRouter()
  const form = useForm<CreateTicketValues>({
    resolver: zodResolver(createTicketSchema),
    defaultValues: DEFAULTS,
    mode: "onTouched",
  })
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  async function submit(values: CreateTicketValues) {
    if (!user) {
      return
    }

    setIsSubmitting(true)

    try {
      const ticket = await services.support.create(values, {
        actorId: user.id,
      })
      toast.success(`Ticket ${ticket.id} was created.`)
      router.push(`/support/${ticket.id}`)
    } catch (cause) {
      form.setError("root", {
        message: isAppError(cause)
          ? cause.message
          : "The ticket could not be created.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const rootError = form.formState.errors.root?.message

  return (
    <div className="space-y-6">
      <PageHeader
        title="Create ticket"
        description="Describe the issue. The ticket is visible to everyone with support access."
        actions={
          <Link
            href="/support"
            className={buttonVariants({
              variant: "ghost",
              className: "h-11 sm:h-[var(--control-height)]",
            })}
          >
            <ArrowLeftIcon aria-hidden="true" />
            Back to support
          </Link>
        }
      />

      <Card className="max-w-3xl">
        <CardContent className="pt-1">
          <Form {...form}>
            <form
              noValidate
              onSubmit={form.handleSubmit(submit)}
              className="space-y-5"
            >
              <FormField
                control={form.control}
                name="subject"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subject</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Short summary of the request"
                        className="h-11 sm:h-[var(--control-height)]"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <FormSelectTrigger>
                          {
                            TICKET_CATEGORY_OPTIONS.find(
                              (option) => option.value === field.value
                            )?.label
                          }
                        </FormSelectTrigger>
                        <SelectContent align="start">
                          {TICKET_CATEGORY_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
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
                  name="priority"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Priority</FormLabel>
                      <Select
                        value={field.value}
                        onValueChange={(value) => {
                          if (typeof value === "string") {
                            field.onChange(value as TicketPriority)
                          }
                        }}
                      >
                        <FormSelectTrigger>
                          {TICKET_PRIORITY_META[field.value].label}
                        </FormSelectTrigger>
                        <SelectContent align="start">
                          {TICKET_PRIORITY_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Message</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        rows={6}
                        placeholder="What happened, and what would help?"
                      />
                    </FormControl>
                    <FormDescription>
                      At least 10 characters. Do not include passwords or card
                      data.
                    </FormDescription>
                    <FormMessage />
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

              <div className="flex flex-col-reverse gap-2 border-t border-border/70 pt-5 sm:flex-row sm:justify-end">
                <Link
                  href="/support"
                  className={buttonVariants({
                    variant: "outline",
                    className: "h-11 sm:h-[var(--control-height)]",
                  })}
                >
                  Cancel
                </Link>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-11 sm:h-[var(--control-height)]"
                >
                  {isSubmitting ? "Creating..." : "Create ticket"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
