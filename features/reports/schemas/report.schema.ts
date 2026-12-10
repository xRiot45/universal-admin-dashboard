import { z } from "zod"

export const reportTypeSchema = z.enum([
  "revenue",
  "users",
  "activity",
  "billing",
  "files",
  "support",
  "roles",
  "audit",
])

export const reportStatusSchema = z.enum(["ready", "archived"])

export const reportFormatSchema = z.enum([
  "text",
  "number",
  "currency",
  "percent",
  "date",
  "status",
])

export const reportSchema = z.strictObject({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(240),
  type: reportTypeSchema,
  status: reportStatusSchema,
  periodLabel: z.string().trim().min(1).max(80),
  from: z.iso.date(),
  to: z.iso.date(),
  createdAt: z.iso.datetime(),
  createdBy: z.string().min(1),
  summary: z.array(
    z.strictObject({
      label: z.string().min(1),
      value: z.union([z.string(), z.number()]),
      format: z.enum(["number", "currency", "percent", "date"]),
    })
  ),
  columns: z.array(
    z.strictObject({
      key: z.string().min(1),
      label: z.string().min(1),
      format: reportFormatSchema,
    })
  ),
  rows: z.array(
    z.strictObject({
      id: z.string().min(1),
      values: z.record(z.string(), z.union([z.string(), z.number()])),
    })
  ),
})
