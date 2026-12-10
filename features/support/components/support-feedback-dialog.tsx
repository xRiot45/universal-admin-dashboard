"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { MessageSquarePlusIcon } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import type { z } from "zod"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Textarea } from "@/components/ui/textarea"
import { useServices } from "@/composition/use-services"
import { useAuth } from "@/features/auth"
import { feedbackSchema } from "@/features/support/schemas/support.schema"
import { isAppError } from "@/lib/types/errors"

type FeedbackValues = z.infer<typeof feedbackSchema>

export function SupportFeedbackDialog() {
  const services = useServices()
  const { user } = useAuth()
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const form = useForm<FeedbackValues>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: { message: "" },
    mode: "onTouched",
  })

  async function submit(values: FeedbackValues) {
    if (!user) {
      return
    }

    setIsSubmitting(true)

    try {
      const ticket = await services.support.submitFeedback(values, {
        actorId: user.id,
      })
      toast.success("Feedback submitted as a support ticket.", {
        action: {
          label: "View ticket",
          onClick: () => router.push(`/support/${ticket.id}`),
        },
      })
      form.reset()
      setOpen(false)
    } catch (cause) {
      form.setError("root", {
        message: isAppError(cause)
          ? cause.message
          : "Feedback could not be submitted.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <Button
        variant="outline"
        className="h-11 sm:h-[var(--control-height)]"
        onClick={() => setOpen(true)}
      >
        <MessageSquarePlusIcon aria-hidden="true" />
        Send feedback
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send workspace feedback</DialogTitle>
            <DialogDescription>
              Feedback becomes a support ticket in the Feedback category.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form
              noValidate
              onSubmit={form.handleSubmit(submit)}
              className="space-y-4"
            >
              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Feedback</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        rows={5}
                        placeholder="What should the team know?"
                      />
                    </FormControl>
                    <FormDescription>
                      At least 10 characters. Stored only in the mock database.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {form.formState.errors.root?.message ? (
                <p
                  role="alert"
                  className="rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-2 text-xs text-destructive"
                >
                  {form.formState.errors.root.message}
                </p>
              ) : null}
              <DialogFooter>
                <Button
                  variant="outline"
                  className="h-11 sm:h-[var(--control-height)]"
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="h-11 sm:h-[var(--control-height)]"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Sending..." : "Submit feedback"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  )
}
