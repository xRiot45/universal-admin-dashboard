import { z } from "zod"

export const ticketStatusSchema = z.enum([
  "open",
  "in_progress",
  "waiting",
  "resolved",
  "closed",
])

export const ticketPrioritySchema = z.enum(["low", "normal", "high", "urgent"])

export const ticketCategorySchema = z.enum([
  "technical",
  "billing",
  "account",
  "feedback",
  "other",
])

export const supportTicketSchema = z.strictObject({
  id: z.string().min(1),
  subject: z.string().trim().min(5).max(120),
  requesterId: z.string().min(1),
  assigneeId: z.string().min(1).optional(),
  category: ticketCategorySchema,
  priority: ticketPrioritySchema,
  status: ticketStatusSchema,
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})

export const supportMessageSchema = z.strictObject({
  id: z.string().min(1),
  ticketId: z.string().min(1),
  authorId: z.string().min(1),
  body: z.string().trim().min(1).max(2000),
  createdAt: z.iso.datetime(),
})

export const createTicketSchema = z.strictObject({
  subject: z
    .string()
    .trim()
    .min(5, "Subject must be at least 5 characters.")
    .max(120, "Subject must be 120 characters or fewer."),
  category: ticketCategorySchema,
  priority: ticketPrioritySchema,
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters.")
    .max(2000, "Message must be 2,000 characters or fewer."),
})

export const replyTicketSchema = z.strictObject({
  body: z
    .string()
    .trim()
    .min(1, "Write a reply.")
    .max(2000, "Replies must be 2,000 characters or fewer."),
})

export const feedbackSchema = z.strictObject({
  message: z
    .string()
    .trim()
    .min(10, "Feedback must be at least 10 characters.")
    .max(1000, "Feedback must be 1,000 characters or fewer."),
})
