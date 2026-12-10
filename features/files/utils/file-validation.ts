import type { FileCategory, FilePreviewKind } from "../types/file.types"

const IMAGE_MIME = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
])

const TEXT_MIME = new Set([
  "text/plain",
  "text/csv",
  "text/markdown",
  "text/x-markdown",
])

const ALLOWED_EXTENSIONS = new Set([
  "png",
  "jpg",
  "jpeg",
  "webp",
  "gif",
  "pdf",
  "txt",
  "csv",
  "md",
])

export function getFileExtension(name: string): string {
  const parts = name.toLowerCase().split(".")
  return parts.length > 1 ? (parts[parts.length - 1] ?? "") : ""
}

const IMAGE_EXTENSIONS = new Set(["png", "jpg", "jpeg", "webp", "gif"])

export function getFileCategory(name: string, mimeType: string): FileCategory {
  const extension = getFileExtension(name)

  if (mimeType.startsWith("image/") || IMAGE_EXTENSIONS.has(extension)) {
    return "image"
  }

  if (extension === "csv" || mimeType.includes("spreadsheet")) {
    return "spreadsheet"
  }

  if (["zip", "rar", "7z", "tar", "gz"].includes(extension)) {
    return "archive"
  }

  if (
    mimeType === "application/pdf" ||
    ["doc", "docx", "pdf", "txt", "md"].includes(extension)
  ) {
    return "document"
  }

  return "other"
}

export function getPreviewKind(
  name: string,
  mimeType: string
): FilePreviewKind {
  const extension = getFileExtension(name)

  if (IMAGE_MIME.has(mimeType) || IMAGE_EXTENSIONS.has(extension)) {
    return "image"
  }

  if (mimeType === "application/pdf" || extension === "pdf") {
    return "pdf"
  }

  if (TEXT_MIME.has(mimeType) || ["txt", "csv", "md"].includes(extension)) {
    return "text"
  }

  return "none"
}

export interface UploadValidationInput {
  name: string
  size: number
  type: string
}

export interface UploadValidationResult {
  valid: boolean
  error?: string
  category: FileCategory
  previewKind: FilePreviewKind
}

export function validateFileUpload(
  file: UploadValidationInput,
  maxSize: number
): UploadValidationResult {
  const name = file.name.trim()
  const extension = getFileExtension(name)
  const mimeType = file.type || "application/octet-stream"

  if (!name) {
    return {
      valid: false,
      error: "Choose a file with a name.",
      category: "other",
      previewKind: "none",
    }
  }

  if (name.length > 120) {
    return {
      valid: false,
      error: "File names must be 120 characters or fewer.",
      category: getFileCategory(name, mimeType),
      previewKind: getPreviewKind(name, mimeType),
    }
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: "The selected file is empty.",
      category: getFileCategory(name, mimeType),
      previewKind: getPreviewKind(name, mimeType),
    }
  }

  if (file.size > maxSize) {
    return {
      valid: false,
      error: "Files must be 5 MB or smaller.",
      category: getFileCategory(name, mimeType),
      previewKind: getPreviewKind(name, mimeType),
    }
  }

  const mimeAllowed =
    IMAGE_MIME.has(mimeType) ||
    TEXT_MIME.has(mimeType) ||
    mimeType === "application/pdf"
  const genericMime = !file.type || file.type === "application/octet-stream"

  if (!ALLOWED_EXTENSIONS.has(extension) || (!mimeAllowed && !genericMime)) {
    return {
      valid: false,
      error: "Use an image, PDF, text, CSV, or Markdown file.",
      category: getFileCategory(name, mimeType),
      previewKind: getPreviewKind(name, mimeType),
    }
  }

  return {
    valid: true,
    category: getFileCategory(name, mimeType),
    previewKind: getPreviewKind(name, mimeType),
  }
}
