import { z } from "zod"

export const MAX_FILE_SIZE = 5 * 1024 * 1024

export const fileCategorySchema = z.enum([
  "image",
  "document",
  "spreadsheet",
  "archive",
  "other",
])

export const filePreviewKindSchema = z.enum(["image", "text", "pdf", "none"])

export const fileSchema = z.strictObject({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(120),
  folderId: z.string().trim().min(1).nullable(),
  category: fileCategorySchema,
  mimeType: z.string().trim().min(1).max(120),
  size: z.number().int().nonnegative().max(MAX_FILE_SIZE),
  ownerId: z.string().min(1),
  previewKind: filePreviewKindSchema,
  previewText: z.string().max(5000).optional(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})

export const createFileSchema = z.strictObject({
  name: z
    .string()
    .trim()
    .min(1, "File name is required.")
    .max(120, "File name must be 120 characters or fewer."),
  folderId: z.string().trim().min(1).nullable(),
  category: fileCategorySchema,
  mimeType: z.string().trim().min(1).max(120),
  size: z
    .number()
    .int()
    .positive("The file is empty.")
    .max(MAX_FILE_SIZE, "Files must be 5 MB or smaller."),
  ownerId: z.string().min(1),
  previewKind: filePreviewKindSchema,
})
