"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { SendIcon } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import type { z } from "zod"

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Textarea } from "@/components/ui/textarea"
import { useServices } from "@/composition/use-services"
import { useAuth } from "@/features/auth"
import { replyTicketSchema } from "@/features/support/schemas/support.schema"
import { isAppError } from "@/lib/types/errors"

type ReplyValues = z.infer<typeof replyTicketSchema>

export function TicketReplyForm({
  ticketId,
  onReplied,
}: {
  ticketId: string
  onReplied: () => void
}) {
  const services = useServices()
  const { user } = useAuth()
  const form = useForm<ReplyValues>({
    resolver: zodResolver(replyTicketSchema),
    defaultValues: { body: "" },
    mode: "onTouched",
  })
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  async function submit(values: ReplyValues) {
    if (!user) {
      return
    }

    setIsSubmitting(true)

    try {
      await services.support.reply(ticketId, values.body, {
        actorId: user.id,
      })
      toast.success("Reply added.")
      form.reset()
      onReplied()
    } catch (cause) {
      form.setError("root", {
        message: isAppError(cause) ? cause.message : "The reply failed.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(submit)} className="space-y-3">
        <FormField
          control={form.control}
          name="body"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Reply</FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  rows={4}
                  placeholder="Add a clear next step or answer."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {form.formState.errors.root?.message ? (
          <p role="alert" className="text-xs text-destructive">
            {form.formState.errors.root.message}
          </p>
        ) : null}
        <div className="flex justify-end">
          <Button
            type="submit"
            className="h-11 sm:h-[var(--control-height)]"
            disabled={isSubmitting}
          >
            <SendIcon aria-hidden="true" />
            {isSubmitting ? "Sending..." : "Send reply"}
          </Button>
        </div>
      </form>
    </Form>
  )
}
