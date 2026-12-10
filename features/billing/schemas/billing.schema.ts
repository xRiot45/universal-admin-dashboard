import { z } from "zod"

export const billingPlanSchema = z.strictObject({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(60),
  description: z.string().trim().min(1).max(200),
  monthlyPrice: z.number().nonnegative(),
  yearlyPrice: z.number().nonnegative(),
  features: z.array(z.string().trim().min(1)),
  limits: z.strictObject({
    seats: z.number().int().positive(),
    storageGb: z.number().int().positive(),
    apiCalls: z.number().int().positive(),
  }),
})

export const subscriptionSchema = z.strictObject({
  planId: z.string().min(1),
  status: z.enum(["active", "trialing", "past_due", "canceled"]),
  cycle: z.enum(["monthly", "yearly"]),
  renewsAt: z.iso.datetime(),
  seatsUsed: z.number().int().nonnegative(),
  seatsIncluded: z.number().int().positive(),
})

export const invoiceSchema = z.strictObject({
  id: z.string().min(1),
  number: z.string().trim().min(1),
  issuedAt: z.iso.date(),
  dueAt: z.iso.date(),
  status: z.enum(["paid", "open", "past_due", "void"]),
  amount: z.number().nonnegative(),
  currency: z.literal("USD"),
  planName: z.string().min(1),
  periodStart: z.iso.date(),
  periodEnd: z.iso.date(),
  lineItems: z.array(
    z.strictObject({
      label: z.string().min(1),
      amount: z.number().nonnegative(),
    })
  ),
})

export const paymentMethodSchema = z.strictObject({
  id: z.string().min(1),
  brand: z.enum(["visa", "mastercard"]),
  last4: z.string().regex(/^\d{4}$/),
  expiryMonth: z.number().int().min(1).max(12),
  expiryYear: z.number().int().min(2026).max(2100),
  isDefault: z.boolean(),
})

export const usageMetricSchema = z.strictObject({
  id: z.string().min(1),
  label: z.string().min(1),
  used: z.number().nonnegative(),
  limit: z.number().positive(),
  unit: z.enum(["seats", "gb", "calls", "projects"]),
})

export const billingSnapshotSchema = z.strictObject({
  plans: z.array(billingPlanSchema),
  subscription: subscriptionSchema,
  currentPlan: billingPlanSchema,
  invoices: z.array(invoiceSchema),
  paymentMethods: z.array(paymentMethodSchema),
  usage: z.array(usageMetricSchema),
})
