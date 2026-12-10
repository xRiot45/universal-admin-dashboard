import {
  FileArchiveIcon,
  FileIcon,
  FileImageIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

import type { FileCategory } from "../types/file.types"

export const FILE_CATEGORY_META: Record<
  FileCategory,
  { label: string; icon: LucideIcon }
> = {
  image: { label: "Image", icon: FileImageIcon },
  document: { label: "Document", icon: FileTextIcon },
  spreadsheet: { label: "Spreadsheet", icon: FileSpreadsheetIcon },
  archive: { label: "Archive", icon: FileArchiveIcon },
  other: { label: "Other", icon: FileIcon },
}

export const FILE_CATEGORY_OPTIONS = (
  Object.entries(FILE_CATEGORY_META) as [
    FileCategory,
    (typeof FILE_CATEGORY_META)[FileCategory],
  ][]
).map(([value, meta]) => ({ value, label: meta.label }))
