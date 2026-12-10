export type FileCategory =
  "image" | "document" | "spreadsheet" | "archive" | "other"

export type FilePreviewKind = "image" | "text" | "pdf" | "none"

export interface FileItem {
  id: string
  name: string
  folderId: string | null
  category: FileCategory
  mimeType: string
  size: number
  ownerId: string
  previewKind: FilePreviewKind
  previewText?: string
  createdAt: string
  updatedAt: string
}

export interface FileFilters {
  search?: string
  folderId?: string | null
  category?: FileCategory
}

export interface CreateFileInput {
  name: string
  folderId: string | null
  category: FileCategory
  mimeType: string
  size: number
  ownerId: string
  previewKind: FilePreviewKind
}

export interface FileFolder {
  id: string
  name: string
  parentId: string | null
}
