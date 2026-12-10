"use client"

import { ImageOffIcon } from "lucide-react"

import type { FilePreview as FilePreviewState } from "@/features/files/hooks/use-file-previews"
import type { FileItem } from "@/features/files/types/file.types"

export function FilePreview({
  file,
  preview,
}: {
  file: FileItem
  preview?: FilePreviewState
}) {
  if (preview?.kind === "image" && preview.url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={preview.url}
        alt={`Preview of ${file.name}`}
        width={640}
        height={360}
        className="max-h-80 w-full rounded-lg border border-border/60 bg-muted/20 object-contain"
      />
    )
  }

  if (preview?.kind === "pdf" && preview.url) {
    return (
      <iframe
        src={preview.url}
        title={`PDF preview of ${file.name}`}
        className="h-80 w-full rounded-lg border border-border/60"
      />
    )
  }

  if (preview?.kind === "text" && preview.text) {
    return (
      <pre className="max-h-80 overflow-auto rounded-lg border border-border/60 bg-muted/25 p-3 text-xs leading-5 whitespace-pre-wrap">
        {preview.text}
      </pre>
    )
  }

  if (file.previewText) {
    return (
      <pre className="max-h-80 overflow-auto rounded-lg border border-border/60 bg-muted/25 p-3 text-xs leading-5 whitespace-pre-wrap">
        {file.previewText}
      </pre>
    )
  }

  return (
    <div className="flex min-h-40 flex-col items-center justify-center rounded-lg border border-dashed border-border/70 bg-muted/15 px-6 py-8 text-center">
      <ImageOffIcon
        aria-hidden="true"
        className="size-5 text-muted-foreground"
      />
      <p className="mt-2 text-xs font-medium">Preview not available</p>
      <p className="mt-1 max-w-xs text-[11px] leading-5 text-muted-foreground">
        Seeded files do not include binary content. Upload a small image, PDF,
        or text file to preview it in this session.
      </p>
    </div>
  )
}
